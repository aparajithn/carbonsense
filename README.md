# CarbonSense - Simple Emissions Reporting for SMBs

**Stop Losing Deals Over Emissions Reporting**

CarbonSense is a simple, affordable SaaS tool for small and mid-sized businesses to track carbon emissions and generate professional PDF reports for customers and procurement teams.

---

## Problem Statement

Small and mid-sized businesses are increasingly being asked to report carbon emissions by:
- Enterprise customers requiring sustainability data in RFPs
- Procurement teams embedding Scope 3 reporting into vendor requirements
- Government contracts mandating emissions disclosures

**Existing solutions are inadequate:**
- Free calculators are manual, spreadsheet-based, and not shareable
- Enterprise platforms (Persefoni, CarbonChain, Coolset) cost $5k-50k/year
- No affordable, self-serve option for SMBs

**CarbonSense fills the gap** at $49/month with simple tracking and professional reporting.

---

## Features

✅ **Track monthly emissions** across Scope 1, 2, and 3:
  - Scope 1: Natural gas, fleet fuel
  - Scope 2: Electricity
  - Scope 3: Business travel (air & ground), waste

✅ **Automatic CO2e calculations** using EPA & IPCC emission factors

✅ **Generate professional PDF reports** with company name, period, breakdown, and methodology

✅ **Historical tracking** with trend visualization

✅ **Simple pricing**: $49/month (first month free)

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (Auth + Postgres + Row Level Security)
- **PDF Generation**: @react-pdf/renderer
- **Deployment**: Vercel (frontend), Supabase (backend)

---

## Emission Factors Used

All calculations use standard emission factors from the EPA and DEFRA:

| Category | Factor | Unit | Source |
|----------|--------|------|--------|
| Electricity (US avg) | 0.92 | lb CO2e/kWh | EPA eGRID 2023 |
| Natural Gas | 11.7 | lb CO2e/therm | EPA GHG Inventory |
| Gasoline | 19.6 | lb CO2e/gallon | EPA GHG Inventory |
| Diesel | 22.5 | lb CO2e/gallon | EPA GHG Inventory |
| Air Travel | 0.24 | lb CO2e/passenger-mile | DEFRA 2024 |
| Ground Travel | 0.79 | lb CO2e/mile | EPA 2024 |
| Waste to Landfill | 1984.0 | lb CO2e/ton | EPA WARM Model 2023 |

**Formula**: `CO2e (tons) = Activity Data × Emission Factor / 2204.62`

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/aparajithn/carbonsense.git
   cd carbonsense
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Set up Supabase database**

   Run the following SQL in your Supabase SQL editor:

   ```sql
   -- Create tables
   CREATE TABLE IF NOT EXISTS public.emission_factors (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     category TEXT NOT NULL,
     factor DECIMAL(10, 4) NOT NULL,
     unit TEXT NOT NULL,
     source TEXT NOT NULL,
     region TEXT DEFAULT 'US',
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   CREATE TABLE IF NOT EXISTS public.emission_entries (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
     period TEXT NOT NULL,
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

   -- Enable RLS
   ALTER TABLE public.emission_factors ENABLE ROW LEVEL SECURITY;
   ALTER TABLE public.emission_entries ENABLE ROW LEVEL SECURITY;

   -- Policies
   CREATE POLICY "emission_factors_select" ON public.emission_factors FOR SELECT TO authenticated USING (true);
   CREATE POLICY "emission_entries_select" ON public.emission_entries FOR SELECT USING (auth.uid() = user_id);
   CREATE POLICY "emission_entries_insert" ON public.emission_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
   CREATE POLICY "emission_entries_update" ON public.emission_entries FOR UPDATE USING (auth.uid() = user_id);
   CREATE POLICY "emission_entries_delete" ON public.emission_entries FOR DELETE USING (auth.uid() = user_id);

   -- Seed emission factors
   INSERT INTO public.emission_factors (category, factor, unit, source, region) VALUES
     ('electricity', 0.92, 'lb CO2e per kWh', 'EPA eGRID 2023', 'US'),
     ('natural_gas', 11.7, 'lb CO2e per therm', 'EPA GHG Inventory', 'US'),
     ('gasoline', 19.6, 'lb CO2e per gallon', 'EPA GHG Inventory', 'US'),
     ('diesel', 22.5, 'lb CO2e per gallon', 'EPA GHG Inventory', 'US'),
     ('air_travel_short', 0.24, 'lb CO2e per passenger-mile', 'DEFRA 2024', 'Global'),
     ('ground_travel_car', 0.79, 'lb CO2e per mile', 'EPA 2024', 'US'),
     ('waste_landfill', 1984.0, 'lb CO2e per ton', 'EPA WARM Model 2023', 'US');
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

---

## Deployment

### Vercel (Frontend)

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

### Supabase (Backend)

Database already configured via SQL setup above.

---

## Project Structure

```
carbonsense/
├── app/
│   ├── page.tsx              # Landing page
│   ├── dashboard/
│   │   └── page.tsx          # Emissions tracking dashboard
│   ├── reports/
│   │   └── page.tsx          # PDF report generation
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── supabase.ts           # Supabase client
│   ├── calculations.ts       # CO2e calculation logic
│   └── utils.ts              # Utility functions
├── types/
│   └── index.ts              # TypeScript type definitions
├── supabase/
│   ├── migrations/           # Database migrations
│   └── seed.sql              # Seed data (emission factors)
├── .env.local                # Environment variables (not committed)
└── README.md
```

---

## Validation Sources

This project is based on real-world demand validated by:

1. **Reddit r/smallbusiness** (195 upvotes, Nov 2025):  
   _"Most options seem built for large corporations or require a lot of manual spreadsheet work."_  
   https://www.reddit.com/r/smallbusiness/comments/1r9cavk/building_a_tool_to_make_emissions_reporting/

2. **Coolset (B2B carbon platform)**:  
   _"Enterprise buyers are embedding Scope 3 emissions into procurement processes."_  
   https://www.coolset.com/academy/why-your-biggest-customers-now-expect-you-to-report-scope-3-emissions

3. **EY Financial Services**:  
   _"SMEs can expect challenges as they begin putting in place processes to collect accurate and quality data for reporting purposes."_  
   https://eyfinancialservicesthoughtgallery.ie/sme-considerations-in-accounting-for-scope-3-ghg-emissions/

---

## Roadmap (Post-MVP)

- [ ] Utility bill upload + OCR extraction
- [ ] Travel expense integrations (Expensify, Concur)
- [ ] Supplier emissions tracking (Scope 3 Category 1)
- [ ] CSV export
- [ ] Multi-user team accounts

---

## License

MIT

---

## Contact

Built by [Aparajith N](https://github.com/aparajithn)

**Feedback welcome!** Open an issue or reach out directly.
