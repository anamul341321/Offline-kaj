ALTER TABLE public.gas_load_jobs
  ADD COLUMN IF NOT EXISTS exclusive_priority boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.gas_load_jobs.exclusive_priority IS 'Temporary service-controlled exclusive processing; active flagged jobs finish before other gas batches resume.';