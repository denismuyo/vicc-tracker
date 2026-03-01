-- ============================================
-- VICC — VersaTech Innovation Control Center
-- Supabase SQL Schema
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- PROFILES (linked to auth.users)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  role        TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'viewer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─────────────────────────────────────────────
-- INNOVATIONS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.innovations (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                TEXT NOT NULL,
  category            TEXT NOT NULL DEFAULT 'Other',
  layer               TEXT NOT NULL DEFAULT 'Core Product',
  stage               TEXT NOT NULL DEFAULT 'Idea'
                        CHECK (stage IN ('Idea', 'Validation', 'Prototype', 'MVP', 'Live')),
  completion_percent  INTEGER NOT NULL DEFAULT 0 CHECK (completion_percent BETWEEN 0 AND 100),
  problem_statement   TEXT,
  vision              TEXT,
  revenue_model       TEXT,
  priority_score      INTEGER NOT NULL DEFAULT 5 CHECK (priority_score BETWEEN 1 AND 10),
  created_by          UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER innovations_updated_at
  BEFORE UPDATE ON public.innovations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ─────────────────────────────────────────────
-- INNOVATION UPDATES (Progress Log)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.innovation_updates (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  innovation_id   UUID NOT NULL REFERENCES public.innovations(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT,
  status_change   TEXT,
  created_by      TEXT NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_innovation_updates_innovation_id ON public.innovation_updates(innovation_id);

-- ─────────────────────────────────────────────
-- GRANTS & COMPETITIONS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.grants_competitions (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  innovation_id    UUID NOT NULL REFERENCES public.innovations(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  organizer        TEXT,
  type             TEXT NOT NULL DEFAULT 'Grant'
                     CHECK (type IN ('Grant', 'Competition', 'Accelerator')),
  stage_applied    TEXT,
  date_applied     DATE,
  status           TEXT NOT NULL DEFAULT 'Applied'
                     CHECK (status IN ('Applied', 'Shortlisted', 'Won', 'Rejected')),
  amount_requested NUMERIC(12, 2) DEFAULT 0,
  amount_awarded   NUMERIC(12, 2) DEFAULT 0,
  notes            TEXT,
  follow_up_date   DATE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_grants_innovation_id ON public.grants_competitions(innovation_id);
CREATE INDEX idx_grants_status ON public.grants_competitions(status);

-- ─────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ─────────────────────────────────────────────

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.innovations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.innovation_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grants_competitions ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, update their own
CREATE POLICY "Users can view all profiles" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Innovations: all authenticated users can read; editors/admins can write
CREATE POLICY "Authenticated users can view innovations" ON public.innovations
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Editors and admins can create innovations" ON public.innovations
  FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT id FROM public.profiles WHERE role IN ('admin', 'editor')
    )
  );

CREATE POLICY "Editors and admins can update innovations" ON public.innovations
  FOR UPDATE USING (
    auth.uid() IN (
      SELECT id FROM public.profiles WHERE role IN ('admin', 'editor')
    )
  );

CREATE POLICY "Admins can delete innovations" ON public.innovations
  FOR DELETE USING (
    auth.uid() IN (
      SELECT id FROM public.profiles WHERE role = 'admin'
    )
  );

-- Innovation Updates: all authenticated can read; editors/admins can write
CREATE POLICY "Authenticated users can view updates" ON public.innovation_updates
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Editors and admins can add updates" ON public.innovation_updates
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Grants: all authenticated can read; editors/admins can write
CREATE POLICY "Authenticated users can view grants" ON public.grants_competitions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Editors and admins can manage grants" ON public.grants_competitions
  FOR ALL USING (
    auth.uid() IN (
      SELECT id FROM public.profiles WHERE role IN ('admin', 'editor')
    )
  );

-- ─────────────────────────────────────────────
-- SAMPLE DATA (Optional — remove for production)
-- ─────────────────────────────────────────────
/*
-- Uncomment and run after creating your first user

INSERT INTO public.innovations (name, category, layer, stage, completion_percent, problem_statement, vision, revenue_model, priority_score) VALUES
  ('AI-Powered Crop Monitor', 'AgriTech', 'Core Product', 'Prototype', 45, 'Smallholder farmers lack affordable precision agriculture tools', 'Democratize precision farming with affordable AI sensors', 'SaaS subscription + hardware', 9),
  ('FinFlow Digital Wallet', 'FinTech', 'Platform', 'MVP', 72, 'Unbanked populations cannot access digital finance', 'Bridge financial inclusion gap in emerging markets', 'Transaction fees + premium accounts', 8),
  ('MedTrack Pro', 'HealthTech', 'Core Product', 'Validation', 23, 'Drug supply chain lacks real-time visibility', 'End-to-end pharmaceutical traceability', 'API licensing + enterprise SaaS', 7),
  ('EduPath AI', 'EdTech', 'Platform', 'Idea', 10, 'Students in rural areas lack personalized learning', 'Adaptive learning for every learner regardless of location', 'Freemium + school enterprise', 6);
*/
