-- BakiBoi (বাকিবই) — 002: Payments (জমা) that sync across every device
-- Run once in Supabase Dashboard -> SQL Editor (project: bakiboi-hackathon). Safe to re-run.
--
-- Why a separate table: `transactions` enforces paid <= total (baki can never go negative),
-- so a repayment cannot be stored as a bill. A payment reduces what the customer owes:
--   outstanding = SUM(baki of DUAL_VERIFIED bills) - SUM(payments)
-- Every payment is HMAC-SHA256 signed by the server (record_hmac) so it is tamper-evident,
-- and the RPC refuses a payment larger than what is actually owed.

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ledger_id UUID NOT NULL REFERENCES public.ledgers(id),
  idempotency_key TEXT UNIQUE NOT NULL,
  amount_paisa BIGINT NOT NULL CHECK (amount_paisa > 0),
  method TEXT NOT NULL CHECK (method IN ('bkash', 'nagad', 'rocket', 'bank', 'cash')),
  trx_id TEXT NOT NULL,
  recorded_by TEXT NOT NULL CHECK (recorded_by IN ('retailer', 'consumer')),
  -- DEMO_VERIFIED = hackathon demo gateway; VERIFIED = confirmed by a real gateway callback
  gateway_status TEXT NOT NULL DEFAULT 'DEMO_VERIFIED' CHECK (gateway_status IN ('DEMO_VERIFIED', 'VERIFIED')),
  record_hmac TEXT NOT NULL,
  created_at_iso TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_payments_ledger ON public.payments(ledger_id, created_at_iso);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "payments_public_read" ON public.payments;
CREATE POLICY "payments_public_read" ON public.payments FOR SELECT USING (true);
-- No INSERT/UPDATE/DELETE policy: clients can only write through the RPC below.

CREATE OR REPLACE FUNCTION public.rpc_record_payment(
  p_secret TEXT,
  p_ledger_id UUID,
  p_idempotency_key TEXT,
  p_amount_paisa BIGINT,
  p_method TEXT,
  p_trx_id TEXT,
  p_recorded_by TEXT,
  p_record_hmac TEXT,
  p_created_at_iso TEXT
) RETURNS public.payments LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_existing public.payments;
  v_row public.payments;
  v_ledger public.ledgers;
  v_verified_baki BIGINT;
  v_paid BIGINT;
BEGIN
  PERFORM public._verify_rpc_secret(p_secret);

  -- Lock the ledger so two payments can never overdraw it at the same time
  SELECT * INTO v_ledger FROM public.ledgers WHERE id = p_ledger_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'LEDGER_NOT_FOUND'; END IF;

  -- Idempotent: the same request twice records one payment
  SELECT * INTO v_existing FROM public.payments WHERE idempotency_key = p_idempotency_key;
  IF FOUND THEN RETURN v_existing; END IF;

  IF p_amount_paisa IS NULL OR p_amount_paisa <= 0 THEN RAISE EXCEPTION 'INVALID_AMOUNT'; END IF;

  SELECT COALESCE(SUM(baki_paisa), 0) INTO v_verified_baki
    FROM public.transactions WHERE ledger_id = p_ledger_id AND status = 'DUAL_VERIFIED';
  SELECT COALESCE(SUM(amount_paisa), 0) INTO v_paid
    FROM public.payments WHERE ledger_id = p_ledger_id;

  IF p_amount_paisa > v_verified_baki - v_paid THEN
    RAISE EXCEPTION 'AMOUNT_EXCEEDS_DUE';
  END IF;

  INSERT INTO public.payments (
    ledger_id, idempotency_key, amount_paisa, method, trx_id, recorded_by,
    record_hmac, created_at_iso
  ) VALUES (
    p_ledger_id, p_idempotency_key, p_amount_paisa, p_method, p_trx_id, p_recorded_by,
    p_record_hmac, p_created_at_iso
  ) RETURNING * INTO v_row;

  UPDATE public.ledgers SET updated_at = now() WHERE id = p_ledger_id;
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.rpc_record_payment TO anon, authenticated;
