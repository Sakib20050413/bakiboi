-- BakiBoi (বাকিবই) / DokanLens AI (SMEChain Edition) — Reproducible Supabase Schema
-- Replace 'REPLACE_WITH_LEDGER_HMAC_SECRET' with your 32-byte LEDGER_HMAC_SECRET before running.

CREATE TABLE IF NOT EXISTS public.app_secrets (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
ALTER TABLE public.app_secrets ENABLE ROW LEVEL SECURITY;

INSERT INTO public.app_secrets (key, value)
VALUES ('rpc_secret', 'REPLACE_WITH_LEDGER_HMAC_SECRET')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('retailer', 'consumer')),
  display_name TEXT NOT NULL,
  shop_name TEXT,
  phone_masked TEXT NOT NULL,
  pin_demo TEXT NOT NULL DEFAULT '1234',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "accounts_public_read" ON public.accounts;
CREATE POLICY "accounts_public_read" ON public.accounts FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.ledgers (
  id UUID PRIMARY KEY,
  retailer_id UUID NOT NULL REFERENCES public.accounts(id),
  consumer_id UUID NOT NULL REFERENCES public.accounts(id),
  head_hash TEXT NOT NULL DEFAULT 'GENESIS',
  head_seq INT NOT NULL DEFAULT 0,
  confirmed_baki_paisa BIGINT NOT NULL DEFAULT 0,
  settled_count INT NOT NULL DEFAULT 0,
  overdue_days INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(retailer_id, consumer_id)
);
ALTER TABLE public.ledgers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ledgers_public_read" ON public.ledgers;
CREATE POLICY "ledgers_public_read" ON public.ledgers FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ledger_id UUID NOT NULL REFERENCES public.ledgers(id),
  idempotency_key TEXT UNIQUE NOT NULL,
  confirm_token TEXT UNIQUE NOT NULL,
  seq_no INT,
  created_by_account_id UUID NOT NULL REFERENCES public.accounts(id),
  confirmed_by_account_id UUID REFERENCES public.accounts(id),
  source_mode TEXT NOT NULL CHECK (source_mode IN ('MRP_SCAN', 'VOICE', 'MANUAL', 'CORRECTION')),
  items_canonical_json TEXT NOT NULL,
  total_paisa BIGINT NOT NULL CHECK (total_paisa >= 0),
  paid_paisa BIGINT NOT NULL CHECK (paid_paisa >= 0 AND paid_paisa <= total_paisa),
  baki_paisa BIGINT NOT NULL CHECK (baki_paisa = total_paisa - paid_paisa),
  status TEXT NOT NULL DEFAULT 'PENDING_CONFIRM' CHECK (status IN ('PENDING_CONFIRM', 'DUAL_VERIFIED', 'DISPUTED')),
  dispute_reason TEXT,
  prev_hash TEXT,
  record_hmac TEXT,
  created_at_iso TEXT NOT NULL,
  confirmed_at_iso TEXT,
  UNIQUE(ledger_id, prev_hash)
);
CREATE INDEX IF NOT EXISTS idx_tx_ledger_seq ON public.transactions(ledger_id, seq_no);
CREATE INDEX IF NOT EXISTS idx_tx_status ON public.transactions(status);
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "transactions_public_read" ON public.transactions;
CREATE POLICY "transactions_public_read" ON public.transactions FOR SELECT USING (true);

CREATE OR REPLACE FUNCTION public._verify_rpc_secret(p_secret TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_expected TEXT;
BEGIN
  SELECT value INTO v_expected FROM public.app_secrets WHERE key = 'rpc_secret';
  IF v_expected IS NULL OR p_secret IS DISTINCT FROM v_expected THEN
    RAISE EXCEPTION 'UNAUTHORIZED_SERVER_SECRET';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_create_pending_tx(
  p_secret TEXT, p_ledger_id UUID, p_idempotency_key TEXT, p_confirm_token TEXT,
  p_created_by UUID, p_source_mode TEXT, p_items_canonical_json TEXT,
  p_total_paisa BIGINT, p_paid_paisa BIGINT, p_baki_paisa BIGINT, p_created_at_iso TEXT
) RETURNS public.transactions LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_existing public.transactions; v_row public.transactions; v_ledger public.ledgers;
BEGIN
  PERFORM public._verify_rpc_secret(p_secret);
  SELECT * INTO v_existing FROM public.transactions WHERE idempotency_key = p_idempotency_key;
  IF FOUND THEN RETURN v_existing; END IF;
  SELECT * INTO v_ledger FROM public.ledgers WHERE id = p_ledger_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'LEDGER_NOT_FOUND'; END IF;
  IF p_created_by <> v_ledger.retailer_id AND p_created_by <> v_ledger.consumer_id THEN
    RAISE EXCEPTION 'NOT_LEDGER_PARTICIPANT';
  END IF;
  INSERT INTO public.transactions (
    ledger_id, idempotency_key, confirm_token, created_by_account_id,
    source_mode, items_canonical_json, total_paisa, paid_paisa, baki_paisa, status, created_at_iso
  ) VALUES (
    p_ledger_id, p_idempotency_key, p_confirm_token, p_created_by,
    p_source_mode, p_items_canonical_json, p_total_paisa, p_paid_paisa, p_baki_paisa, 'PENDING_CONFIRM', p_created_at_iso
  ) RETURNING * INTO v_row;
  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_confirm_tx(
  p_secret TEXT, p_tx_id UUID, p_confirm_token TEXT, p_confirmed_by UUID,
  p_expected_prev_hash TEXT, p_record_hmac TEXT, p_confirmed_at_iso TEXT
) RETURNS public.transactions LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_tx public.transactions; v_ledger public.ledgers; v_next_seq INT;
BEGIN
  PERFORM public._verify_rpc_secret(p_secret);
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_tx_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'TX_NOT_FOUND'; END IF;
  IF v_tx.status = 'DUAL_VERIFIED' THEN RETURN v_tx; END IF;
  IF v_tx.status <> 'PENDING_CONFIRM' THEN RAISE EXCEPTION 'TX_NOT_PENDING'; END IF;
  IF v_tx.confirm_token <> p_confirm_token THEN RAISE EXCEPTION 'INVALID_CONFIRM_TOKEN'; END IF;
  IF p_confirmed_by = v_tx.created_by_account_id THEN RAISE EXCEPTION 'SELF_CONFIRM_FORBIDDEN'; END IF;
  SELECT * INTO v_ledger FROM public.ledgers WHERE id = v_tx.ledger_id FOR UPDATE;
  IF p_confirmed_by <> v_ledger.retailer_id AND p_confirmed_by <> v_ledger.consumer_id THEN
    RAISE EXCEPTION 'NOT_LEDGER_PARTICIPANT';
  END IF;
  IF v_ledger.head_hash <> p_expected_prev_hash THEN RAISE EXCEPTION 'CHAIN_HEAD_MISMATCH'; END IF;
  v_next_seq := v_ledger.head_seq + 1;
  UPDATE public.transactions SET
    status = 'DUAL_VERIFIED', confirmed_by_account_id = p_confirmed_by, seq_no = v_next_seq,
    prev_hash = v_ledger.head_hash, record_hmac = p_record_hmac, confirmed_at_iso = p_confirmed_at_iso
  WHERE id = p_tx_id RETURNING * INTO v_tx;
  UPDATE public.ledgers SET
    head_hash = p_record_hmac, head_seq = v_next_seq,
    confirmed_baki_paisa = confirmed_baki_paisa + v_tx.baki_paisa, updated_at = now()
  WHERE id = v_ledger.id;
  RETURN v_tx;
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_dispute_tx(
  p_secret TEXT, p_tx_id UUID, p_confirm_token TEXT, p_dispute_by UUID, p_reason TEXT
) RETURNS public.transactions LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_tx public.transactions;
BEGIN
  PERFORM public._verify_rpc_secret(p_secret);
  SELECT * INTO v_tx FROM public.transactions WHERE id = p_tx_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'TX_NOT_FOUND'; END IF;
  IF v_tx.status <> 'PENDING_CONFIRM' THEN RAISE EXCEPTION 'TX_NOT_PENDING'; END IF;
  IF v_tx.confirm_token <> p_confirm_token THEN RAISE EXCEPTION 'INVALID_CONFIRM_TOKEN'; END IF;
  IF p_dispute_by = v_tx.created_by_account_id THEN RAISE EXCEPTION 'SELF_DISPUTE_FORBIDDEN'; END IF;
  UPDATE public.transactions SET status = 'DISPUTED', dispute_reason = p_reason
  WHERE id = p_tx_id RETURNING * INTO v_tx;
  RETURN v_tx;
END;
$$;

GRANT EXECUTE ON FUNCTION public.rpc_create_pending_tx TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_confirm_tx TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_dispute_tx TO anon, authenticated;
