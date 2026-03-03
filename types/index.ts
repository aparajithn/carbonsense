export interface EmissionFactor {
  id: string
  category: string
  factor: number
  unit: string
  source: string
  region: string
}

export interface EmissionEntry {
  id?: string
  user_id?: string
  period: string
  scope_1_natural_gas_therms?: number
  scope_1_fleet_fuel_gallons?: number
  scope_2_electricity_kwh?: number
  scope_3_air_travel_miles?: number
  scope_3_ground_travel_miles?: number
  scope_3_waste_tons?: number
  total_co2e_tons: number
  created_at?: string
  updated_at?: string
}

export interface EmissionInputs {
  naturalGas: number
  fleetFuel: number
  electricity: number
  airTravel: number
  groundTravel: number
  waste: number
}

export interface EmissionBreakdown {
  scope1: number
  scope2: number
  scope3: number
  total: number
  details: {
    naturalGas: number
    fleetFuel: number
    electricity: number
    airTravel: number
    groundTravel: number
    waste: number
  }
}
