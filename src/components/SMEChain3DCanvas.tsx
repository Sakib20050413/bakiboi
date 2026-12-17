"use client";

import { useEffect, useRef } from "react";

interface SMEChain3DCanvasProps {
  tampered: boolean;
  blockCount: number;
  className?: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const CUBE_VERTS: Vec3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

const CUBE_FACES: number[][] = [
  [0, 1, 2, 3], // back
  [4, 5, 6, 7], // front
  [0, 1, 5, 4], // top
  [2, 3, 7, 6], // bottom
  [1, 2, 6, 5], // right
  [0, 3, 7, 4], // left
];

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  // Rotate around Z
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x1 * cosZ - y2 * sinZ,
    y: x1 * sinZ + y2 * cosZ,
    z: z2,
  };
}

/**
 * Lightweight, zero-dependency real-time 3D perspective cryptographic ledger renderer.
 * Renders depth-sorted 3D glass-emerald SMEChain cubes linked by animated hash conduits
 * with live pointer-orbit camera & crimson 3D tamper-break shockwave physics.
 */
export function SMEChain3DCanvas({
  tampered,
  blockCount,
  className = "",
}: SMEChain3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });
  const tamperedRef = useRef(tampered);

  useEffect(() => {
    tamperedRef.current = tampered;
  }, [tampered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 440;
    let height = 210;

    // Seeded 3D ambient vault dust particles
    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 73) % 100 - 50) * 6.4,
      y: ((i * 41) % 100 - 50) * 3.1,
      z: ((i * 29) % 100 - 50) * 4.5,
      r: 1 + (i % 3) * 0.55,
      gold: i % 4 === 0,
    }));

    // Sparks for tampered head block
    const sparks = Array.from({ length: 16 }, (_, i) => ({
      angle: (i / 16) * Math.PI * 2,
      speed: 0.7 + (i % 4) * 0.35,
      phase: (i * 0.37) % 1,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const project = (v: Vec3) => {
      const fov = 420;
      const depth = fov + v.z + 180;
      const scale = fov / Math.max(depth, 80);
      return {
        x: width / 2 + v.x * scale,
        y: height / 2 + v.y * scale,
        scale,
        z: v.z,
      };
    };

    const labels = [
      "GENESIS",
      "#01",
      "#02",
      "#03",
      "#04",
      `#0${Math.min(Math.max(blockCount, 6), 9)}`,
    ];

    const renderFrame = (timeMs: number) => {
      const t = reducedMotion ? 1.2 : timeMs * 0.001;
      const isTampered = tamperedRef.current;

      // Smooth pointer camera damping
      pointerRef.current.cx += (pointerRef.current.tx - pointerRef.current.cx) * 0.08;
      pointerRef.current.cy += (pointerRef.current.ty - pointerRef.current.cy) * 0.08;

      const camRy = pointerRef.current.cx * 0.38 + Math.sin(t * 0.45) * 0.16;
      const camRx = 0.24 + pointerRef.current.cy * 0.25 + Math.cos(t * 0.38) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric center glow
      const bgGrad = ctx.createRadialGradient(
        width * 0.52,
        height * 0.5,
        10,
        width * 0.52,
        height * 0.5,
        width * 0.55
      );
      if (isTampered) {
        bgGrad.addColorStop(0, "rgba(220, 38, 38, 0.22)");
        bgGrad.addColorStop(0.55, "rgba(11, 95, 115, 0.10)");
        bgGrad.addColorStop(1, "rgba(42, 14, 18, 0)");
      } else {
        bgGrad.addColorStop(0, "rgba(62, 157, 179, 0.18)");
        bgGrad.addColorStop(0.55, "rgba(11, 95, 115, 0.08)");
        bgGrad.addColorStop(1, "rgba(42, 14, 18, 0)");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Render 3D ambient vault particles
      for (const pt of particles) {
        const drifted: Vec3 = {
          x: pt.x,
          y: pt.y + Math.sin(t * 0.8 + pt.x * 0.03) * 8,
          z: pt.z,
        };
        const rot = rotatePoint(drifted, camRx, camRy, 0);
        const proj = project(rot);
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, pt.r * proj.scale, 0, Math.PI * 2);
        ctx.fillStyle = pt.gold
          ? `rgba(251, 191, 36, ${0.32 * proj.scale})`
          : `rgba(164, 214, 226, ${0.3 * proj.scale})`;
        ctx.fill();
      }

      // Compute 6 3D block centers along a gentle spatial arc
      const spreadX = Math.min(width * 0.78, 360);
      const cubeHalf = width < 360 ? 15 : 19;
      const centers = labels.map((_, idx) => {
        const u = idx / (labels.length - 1); // 0..1
        const isHead = idx === labels.length - 1;
        const jitterX = isTampered && isHead && !reducedMotion ? Math.sin(t * 42) * 3.5 : 0;
        const jitterY = isTampered && isHead && !reducedMotion ? Math.cos(t * 36) * 3.5 : 0;
        const worldPos: Vec3 = {
          x: (u - 0.5) * spreadX + (isTampered && isHead ? 10 : 0) + jitterX,
          y: Math.sin(u * Math.PI * 1.35 + t * 0.9) * 16 + (isTampered && isHead ? -8 : 0) + jitterY,
          z: Math.cos(u * Math.PI - 0.5) * 44,
        };
        const camPos = rotatePoint(worldPos, camRx, camRy, 0);
        return {
          idx,
          isHead,
          label: labels[idx],
          worldPos,
          camPos,
          proj: project(camPos),
        };
      });

      // Draw luminous 3D hash conduit beams connecting consecutive blocks
      for (let i = 0; i < centers.length - 1; i++) {
        const a = centers[i];
        const b = centers[i + 1];
        const brokenLink = isTampered && i === centers.length - 2;

        ctx.save();
        if (brokenLink) {
          // Snapped crimson link with gap in middle
          const mx = (a.proj.x + b.proj.x) / 2;
          const my = (a.proj.y + b.proj.y) / 2;
          ctx.strokeStyle = "rgba(248, 113, 113, 0.85)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(a.proj.x, a.proj.y);
          ctx.lineTo(mx - 6, my - 5);
          ctx.moveTo(mx + 6, my + 5);
          ctx.lineTo(b.proj.x, b.proj.y);
          ctx.stroke();

          // Red X break indicator
          ctx.setLineDash([]);
          ctx.strokeStyle = "#F87171";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(mx - 5, my - 5);
          ctx.lineTo(mx + 5, my + 5);
          ctx.moveTo(mx + 5, my - 5);
          ctx.lineTo(mx - 5, my + 5);
          ctx.stroke();
        } else {
          const lineGrad = ctx.createLinearGradient(a.proj.x, a.proj.y, b.proj.x, b.proj.y);
          lineGrad.addColorStop(0, "rgba(62, 157, 179, 0.35)");
          lineGrad.addColorStop(0.5, "rgba(164, 214, 226, 0.85)");
          lineGrad.addColorStop(1, "rgba(251, 191, 36, 0.55)");
          ctx.strokeStyle = lineGrad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(a.proj.x, a.proj.y);
          ctx.lineTo(b.proj.x, b.proj.y);
          ctx.stroke();

          // Animated glowing verification pulse packet traveling along hash conduit
          const pulseU = (t * 0.75 + i * 0.21) % 1;
          const px = a.proj.x + (b.proj.x - a.proj.x) * pulseU;
          const py = a.proj.y + (b.proj.y - a.proj.y) * pulseU;
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "#FDE68A";
          ctx.fill();
        }
        ctx.restore();
      }

      // Depth-sort blocks back-to-front (painter's algorithm)
      const sortedBlocks = [...centers].sort((a, b) => b.camPos.z - a.camPos.z);

      for (const blk of sortedBlocks) {
        const isBrokenHead = isTampered && blk.isHead;
        const size = blk.isHead ? cubeHalf * 1.18 : blk.idx === 0 ? cubeHalf * 1.06 : cubeHalf;
        const selfRy = t * (blk.isHead ? 0.9 : 0.55) + blk.idx * 0.65;
        const selfRx = 0.45 + Math.sin(t * 0.7 + blk.idx) * 0.22;

        // Transform all 8 cube vertices into camera space & project
        const vertsCam = CUBE_VERTS.map((v) => {
          const local = rotatePoint(
            { x: v.x * size, y: v.y * size, z: v.z * size },
            selfRx,
            selfRy,
            isBrokenHead ? 0.35 : 0.12
          );
          const world = {
            x: blk.worldPos.x + local.x,
            y: blk.worldPos.y + local.y,
            z: blk.worldPos.z + local.z,
          };
          const cam = rotatePoint(world, camRx, camRy, 0);
          return { cam, proj: project(cam) };
        });

        // Sort cube faces back-to-front
        const facesWithDepth = CUBE_FACES.map((face, fIdx) => {
          const avgZ =
            face.reduce((sum, vi) => sum + vertsCam[vi].cam.z, 0) / face.length;
          return { face, fIdx, avgZ };
        }).sort((a, b) => b.avgZ - a.avgZ);

        // Draw top 4 front-most glass faces
        for (const { face, fIdx } of facesWithDepth.slice(2)) {
          ctx.beginPath();
          face.forEach((vi, k) => {
            const p = vertsCam[vi].proj;
            if (k === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.closePath();

          if (isBrokenHead) {
            ctx.fillStyle =
              fIdx % 2 === 0 ? "rgba(220, 38, 38, 0.42)" : "rgba(153, 27, 27, 0.58)";
            ctx.strokeStyle = "rgba(252, 165, 165, 0.95)";
          } else if (blk.isHead) {
            ctx.fillStyle =
              fIdx % 2 === 0 ? "rgba(62, 157, 179, 0.38)" : "rgba(11, 95, 115, 0.62)";
            ctx.strokeStyle = "rgba(253, 230, 138, 0.92)";
          } else if (blk.idx === 0) {
            ctx.fillStyle =
              fIdx % 2 === 0 ? "rgba(245, 158, 11, 0.25)" : "rgba(11, 95, 115, 0.55)";
            ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
          } else {
            ctx.fillStyle =
              fIdx % 2 === 0 ? "rgba(62, 157, 179, 0.22)" : "rgba(8, 75, 91, 0.52)";
            ctx.strokeStyle = "rgba(164, 214, 226, 0.78)";
          }
          ctx.lineWidth = blk.isHead ? 1.5 : 1.1;
          ctx.fill();
          ctx.stroke();
        }

        // Crimson tamper sparks orbiting broken head block
        if (isBrokenHead) {
          for (const sp of sparks) {
            const dist = 20 + ((t * sp.speed + sp.phase) % 1) * 28;
            const alpha = 1 - ((t * sp.speed + sp.phase) % 1);
            const sx = blk.proj.x + Math.cos(sp.angle + t * 1.4) * dist;
            const sy = blk.proj.y + Math.sin(sp.angle + t * 1.4) * dist * 0.72;
            ctx.beginPath();
            ctx.arc(sx, sy, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(252, 165, 165, ${alpha.toFixed(2)})`;
            ctx.fill();
          }
        }

        // Crisp monospace label beneath each 3D cube
        ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = isBrokenHead
          ? "#FCA5A5"
          : blk.isHead
          ? "#FDE68A"
          : "rgba(255, 244, 230, 0.88)";
        ctx.fillText(blk.label, blk.proj.x, blk.proj.y + size * blk.proj.scale + 16);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [blockCount]);

  return (
    <div
      className={`relative rounded-2xl border overflow-hidden select-none ${
        tampered
          ? "border-error/60 bg-[#2A0E12]"
          : "border-vault-border bg-[#2A0E12]"
      } ${className}`}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }}
      onPointerLeave={() => {
        pointerRef.current.tx = 0;
        pointerRef.current.ty = 0;
      }}
    >
      {/* Top Telemetry Overlay Bar */}
      <div className="pointer-events-none absolute top-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2 text-[10px] font-mono">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-vault-mid/90 border border-vault-border text-vault-muted font-bold tracking-wider">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              tampered ? "bg-error" : "bg-vault-muted animate-chain-pulse"
            }`}
          />
          3D SMECHAIN ENGINE
        </span>
        <span
          className={`px-2 py-0.5 rounded-full font-bold tracking-wider ${
            tampered
              ? "bg-error text-on-primary border border-error-container/50"
              : "bg-vault-mid/90 text-gold-soft border border-gold-accent/35"
          }`}
        >
          {tampered ? "HMAC SHATTERED" : `${blockCount} SEALED BLOCKS`}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D HMAC-SHA256 cryptographic ledger chain visualization"
        className="block w-full h-[195px] sm:h-[215px] cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
