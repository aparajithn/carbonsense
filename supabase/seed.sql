-- Seed emission factors (US defaults from EPA & DEFRA)
-- All factors convert to lb CO2e, then we divide by 2204.62 to get tons CO2e

INSERT INTO public.emission_factors (category, factor, unit, source, region) VALUES
  -- Scope 2: Electricity
  ('electricity', 0.92, 'lb CO2e per kWh', 'EPA eGRID 2023', 'US'),
  
  -- Scope 1: Fuels
  ('natural_gas', 11.7, 'lb CO2e per therm', 'EPA GHG Inventory', 'US'),
  ('gasoline', 19.6, 'lb CO2e per gallon', 'EPA GHG Inventory', 'US'),
  ('diesel', 22.5, 'lb CO2e per gallon', 'EPA GHG Inventory', 'US'),
  
  -- Scope 3: Travel
  ('air_travel_short', 0.24, 'lb CO2e per passenger-mile', 'DEFRA 2024', 'Global'),
  ('air_travel_medium', 0.18, 'lb CO2e per passenger-mile', 'DEFRA 2024', 'Global'),
  ('air_travel_long', 0.22, 'lb CO2e per passenger-mile', 'DEFRA 2024', 'Global'),
  ('ground_travel_car', 0.79, 'lb CO2e per mile', 'EPA 2024', 'US'),
  
  -- Scope 3: Waste
  ('waste_landfill', 1984.0, 'lb CO2e per ton', 'EPA WARM Model 2023', 'US');
