import { EmissionInputs, EmissionBreakdown } from '@/types'

// Emission factors (lb CO2e per unit) from EPA & DEFRA
const EMISSION_FACTORS = {
  electricity: 0.92,        // lb CO2e per kWh
  naturalGas: 11.7,         // lb CO2e per therm
  gasoline: 19.6,           // lb CO2e per gallon
  airTravel: 0.24,          // lb CO2e per passenger-mile
  groundTravel: 0.79,       // lb CO2e per mile
  wasteLandfill: 1984.0,    // lb CO2e per ton
}

// Convert lb to tons (1 ton = 2204.62 lb)
const LB_TO_TONS = 2204.62

export function calculateEmissions(inputs: EmissionInputs): EmissionBreakdown {
  // Calculate each category in lb CO2e, then convert to tons
  const naturalGasCO2e = (inputs.naturalGas * EMISSION_FACTORS.naturalGas) / LB_TO_TONS
  const fleetFuelCO2e = (inputs.fleetFuel * EMISSION_FACTORS.gasoline) / LB_TO_TONS
  const electricityCO2e = (inputs.electricity * EMISSION_FACTORS.electricity) / LB_TO_TONS
  const airTravelCO2e = (inputs.airTravel * EMISSION_FACTORS.airTravel) / LB_TO_TONS
  const groundTravelCO2e = (inputs.groundTravel * EMISSION_FACTORS.groundTravel) / LB_TO_TONS
  const wasteCO2e = (inputs.waste * EMISSION_FACTORS.wasteLandfill) / LB_TO_TONS

  // Aggregate by scope
  const scope1 = naturalGasCO2e + fleetFuelCO2e
  const scope2 = electricityCO2e
  const scope3 = airTravelCO2e + groundTravelCO2e + wasteCO2e
  const total = scope1 + scope2 + scope3

  return {
    scope1: parseFloat(scope1.toFixed(4)),
    scope2: parseFloat(scope2.toFixed(4)),
    scope3: parseFloat(scope3.toFixed(4)),
    total: parseFloat(total.toFixed(4)),
    details: {
      naturalGas: parseFloat(naturalGasCO2e.toFixed(4)),
      fleetFuel: parseFloat(fleetFuelCO2e.toFixed(4)),
      electricity: parseFloat(electricityCO2e.toFixed(4)),
      airTravel: parseFloat(airTravelCO2e.toFixed(4)),
      groundTravel: parseFloat(groundTravelCO2e.toFixed(4)),
      waste: parseFloat(wasteCO2e.toFixed(4)),
    },
  }
}

export function formatPeriod(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function parsePeriod(period: string): Date {
  const [year, month] = period.split('-').map(Number)
  return new Date(year, month - 1)
}

export function formatPeriodDisplay(period: string): string {
  const date = parsePeriod(period)
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}
