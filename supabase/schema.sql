-- DS Finanças - Supabase Database Schema
-- Run this in your Supabase SQL Editor to set up the required tables

-- ============================================================
-- 1. PROFILES TABLE
-- Stores additional user information linked to auth.users
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NONT NULL,
  email TEXT OT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- ============================================================
-- 2. TRANSACTIONS TABLE
-- Stores all financial transactions (incomes and expenses)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  value DECIMAL(12, 2) NOT NULL CHECK (value > 0),
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Policies for transactions
DROP POLICY IF EXISTS "Users can view their own transactions" ON public.transactions;
CREATE POLICY "Users can view their own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own transactions" ON public.transactions;
CREATE POLICY "Users can insert their own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own transactions" ON public.transactions;
CREATE POLICY "Users can update their own transactions"
  ON public.transactions FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own transactions" ON public.transactions;
CREATE POLICY "Users can delete their own transactions"
  ON public.transactions FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- 3. INDEXES for better query performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_transactions_user_id
  ON public.transactions(user_id);

CREATE INDEX IF NOT EXISTS idx_transactions_date
  ON public.transactions(date);

CREATE INDEX IF NOT EXISTS idx_transactions_type
  ON public.transactions(type);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date
  ON public.transactions(user_id, date);

-- ============================================================
-- 4. TRIGGER: Auto-create profile on user signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ============================================================
-- SAMPLE DATA (Optional - for testing)
-- Uncomment and replace {USER_ID} with your actual user UUID
-- ============================================================
-- INSERT INTO public.transactions (user_id, name, category, value, type, date) VALUES
-- ('{USER_ID}', 'Salário Janeiro', 'Salário', 5000.00, 'income', '2025-01-05'),
-- ('{USER_ID}', 'Freelance projeto web', 'Freelance', 800.00, 'income', '2025-01-10'),
-- ('{USER_ID}', 'Vale Alimentação', 'Vale Alimentação', 400.00, 'income', '2025-01-01'),
-- ('{USER_ID}', 'Mercado semanal', 'Mercado', 320.00, 'expense', '2025-01-08'),
-- ('{USER_ID}', 'Conta de água', 'Água', 85.00, 'expense', '2025-01-12'),
-- ('{USER_ID}', 'Internet banda larga', 'Internet', 99.90, 'expense', '2025-01-15'),
-- ('{USER_ID}', 'Delivery iFood', 'Delivery', 75.00, 'expense', '2025-01-18'),
-- ('{USER_ID}', 'Academia mensal', 'Academia', 120.00, 'expense', '2025-01-02');
