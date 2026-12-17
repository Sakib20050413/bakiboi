// Converts browser MediaRecorder audio blobs (WebM/MP4) into compact 16kHz Mono PCM WAV
// so Google Gemini 2.5 Flash handles BOTH Android Chrome and iPhone Safari reliably!

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeMonoWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

export async function blobToGeminiAudio(
  rawBlob: Blob,
  fallbackMime: string
): Promise<{ audioBase64: string; mimeType: string }> {
  let finalBlob = rawBlob;
  let finalMime = fallbackMime;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      const arrayBuf = await rawBlob.arrayBuffer();
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      await ctx.close();

      // Downsample to 16kHz mono for small payload (<300KB for 10s)
      const targetRate = 16000;
      const offline = new OfflineAudioContext(
        1,
        Math.max(1, Math.ceil(decoded.duration * targetRate)),
        targetRate
      );
      const src = offline.createBufferSource();
      src.buffer = decoded;
      src.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      finalBlob = encodeMonoWav(rendered.getChannelData(0), targetRate);
      finalMime = "audio/wav";
    }
  } catch {
    // Graceful fallback to original MediaRecorder blob
  }

  const audioBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Audio read failed"));
    reader.readAsDataURL(finalBlob);
  });

  return { audioBase64, mimeType: finalMime };
}
