-- CarbonSense Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  company_name TEXT NOT NULL,
  industry TEXT,
  location TEXT DEFAULT 'US',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emission factors lookup table
CREATE TABLE IF NOT EXISTS public.emission_factors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  factor DECIMAL(10, 4) NOT NULL,
  unit TEXT NOT NULL,
  source TEXT NOT NULL,
  region TEXT DEFAULT 'US',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emission entries table
CREATE TABLE IF NOT EXISTS public.emission_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period TEXT NOT NULL, -- e.g., "2026-03" for March 2026
  scope_1_natural_gas_therms DECIMAL(10, 2),
  scope_1_fleet_fuel_gallons DECIMAL(10, 2),
  scope_2_electricity_kwh DECIMAL(10, 2),
  scope_3_air_travel_miles DECIMAL(10, 2),
  scope_3_ground_travel_miles DECIMAL(10, 2),
  scope_3_waste_tons DECIMAL(10, 2),
  total_co2e_tons DECIMAL(10, 4) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, period)
);

-- Row Level Security (RLS) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emission_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emission_factors ENABLE ROW LEVEL SECURITY;

-- Users can only see and edit their own data
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Emission entries policies
CREATE POLICY "Users can view own emissions" ON public.emission_entries
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own emissions" ON public.emission_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own emissions" ON public.emission_entries
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own emissions" ON public.emission_entries
  FOR DELETE USING (auth.uid() = user_id);

-- Emission factors are public (read-only for all authenticated users)
CREATE POLICY "Emission factors are viewable by all" ON public.emission_factors
  FOR SELECT TO authenticated USING (true);

-- Indexes for performance
CREATE INDEX idx_emission_entries_user_id ON public.emission_entries(user_id);
CREATE INDEX idx_emission_entries_period ON public.emission_entries(period);
CREATE INDEX idx_emission_factors_category ON public.emission_factors(category);
