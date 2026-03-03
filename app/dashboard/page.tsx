'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart3, FileDown, TrendingUp } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { calculateEmissions, formatPeriod, formatPeriodDisplay } from '@/lib/calculations'
import { EmissionEntry, EmissionInputs } from '@/types'
import Link from 'next/link'

export default function Dashboard() {
  const [inputs, setInputs] = useState<EmissionInputs>({
    naturalGas: 0,
    fleetFuel: 0,
    electricity: 0,
    airTravel: 0,
    groundTravel: 0,
    waste: 0,
  })
  
  const [selectedPeriod, setSelectedPeriod] = useState<string>(formatPeriod(new Date()))
  const [entries, setEntries] = useState<EmissionEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [companyName, setCompanyName] = useState('')
  
  const supabase = createClient()

  useEffect(() => {
    checkUser()
    loadEntries()
  }, [])

  useEffect(() => {
    loadEntryForPeriod()
  }, [selectedPeriod, entries])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      // For demo purposes, sign in anonymously
      const { data } = await supabase.auth.signInAnonymously()
      setUser(data.user)
    } else {
      setUser(user)
    }
  }

  async function loadEntries() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('emission_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('period', { ascending: false })

    if (data) setEntries(data)
  }

  function loadEntryForPeriod() {
    const entry = entries.find(e => e.period === selectedPeriod)
    if (entry) {
      setInputs({
        naturalGas: entry.scope_1_natural_gas_therms || 0,
        fleetFuel: entry.scope_1_fleet_fuel_gallons || 0,
        electricity: entry.scope_2_electricity_kwh || 0,
        airTravel: entry.scope_3_air_travel_miles || 0,
        groundTravel: entry.scope_3_ground_travel_miles || 0,
        waste: entry.scope_3_waste_tons || 0,
      })
    } else {
      setInputs({
        naturalGas: 0,
        fleetFuel: 0,
        electricity: 0,
        airTravel: 0,
        groundTravel: 0,
        waste: 0,
      })
    }
  }

  async function saveEntry() {
    setLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please sign in to save data')
      setLoading(false)
      return
    }

    const breakdown = calculateEmissions(inputs)
    
    const entry: Partial<EmissionEntry> = {
      user_id: user.id,
      period: selectedPeriod,
      scope_1_natural_gas_therms: inputs.naturalGas,
      scope_1_fleet_fuel_gallons: inputs.fleetFuel,
      scope_2_electricity_kwh: inputs.electricity,
      scope_3_air_travel_miles: inputs.airTravel,
      scope_3_ground_travel_miles: inputs.groundTravel,
      scope_3_waste_tons: inputs.waste,
      total_co2e_tons: breakdown.total,
    }

    const { error } = await supabase
      .from('emission_entries')
      .upsert(entry, { onConflict: 'user_id,period' })

    if (error) {
      alert('Error saving: ' + error.message)
    } else {
      alert('Saved successfully!')
      await loadEntries()
    }
    
    setLoading(false)
  }

  const breakdown = calculateEmissions(inputs)
  
  // Generate last 12 months for period selector
  const periods = Array.from({ length: 12 }, (_, i) => {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    return formatPeriod(date)
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-green-600" />
            <span className="text-xl font-bold">CarbonSense</span>
          </Link>
          <nav className="flex gap-4 items-center">
            <Link href="/reports">
              <Button variant="outline">
                <FileDown className="w-4 h-4 mr-2" />
                Reports
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Emissions Dashboard</h1>
          <p className="text-gray-600">Track your monthly carbon footprint</p>
        </div>

        {/* Period Selector */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Select Reporting Period</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <Label>Month</Label>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {periods.map(period => (
                      <SelectItem key={period} value={period}>
                        {formatPeriodDisplay(period)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Input Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Activity Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Scope 1 */}
                <div>
                  <h3 className="font-semibold mb-3 text-sm text-gray-500">SCOPE 1 (Direct Emissions)</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="naturalGas">Natural Gas (therms)</Label>
                      <Input
                        id="naturalGas"
                        type="number"
                        value={inputs.naturalGas}
                        onChange={(e) => setInputs({ ...inputs, naturalGas: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="fleetFuel">Fleet Fuel - Gasoline (gallons)</Label>
                      <Input
                        id="fleetFuel"
                        type="number"
                        value={inputs.fleetFuel}
                        onChange={(e) => setInputs({ ...inputs, fleetFuel: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                {/* Scope 2 */}
                <div>
                  <h3 className="font-semibold mb-3 text-sm text-gray-500">SCOPE 2 (Electricity)</h3>
                  <div>
                    <Label htmlFor="electricity">Electricity (kWh)</Label>
                    <Input
                      id="electricity"
                      type="number"
                      value={inputs.electricity}
                      onChange={(e) => setInputs({ ...inputs, electricity: parseFloat(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Scope 3 */}
                <div>
                  <h3 className="font-semibold mb-3 text-sm text-gray-500">SCOPE 3 (Indirect Emissions)</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="airTravel">Air Travel (miles)</Label>
                      <Input
                        id="airTravel"
                        type="number"
                        value={inputs.airTravel}
                        onChange={(e) => setInputs({ ...inputs, airTravel: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="groundTravel">Ground Travel (miles)</Label>
                      <Input
                        id="groundTravel"
                        type="number"
                        value={inputs.groundTravel}
                        onChange={(e) => setInputs({ ...inputs, groundTravel: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="waste">Waste to Landfill (tons)</Label>
                      <Input
                        id="waste"
                        type="number"
                        value={inputs.waste}
                        onChange={(e) => setInputs({ ...inputs, waste: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={saveEntry} disabled={loading} className="w-full">
                  {loading ? 'Saving...' : 'Save Emission Data'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Results Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Total Emissions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-600 mb-2">
                    {breakdown.total.toFixed(2)}
                  </div>
                  <div className="text-gray-600">tons CO2e</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Breakdown by Scope</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Scope 1 (Direct)</span>
                  <span className="font-semibold">{breakdown.scope1.toFixed(2)} tons</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Scope 2 (Electricity)</span>
                  <span className="font-semibold">{breakdown.scope2.toFixed(2)} tons</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Scope 3 (Indirect)</span>
                  <span className="font-semibold">{breakdown.scope3.toFixed(2)} tons</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Natural Gas</span>
                  <span>{breakdown.details.naturalGas.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Fleet Fuel</span>
                  <span>{breakdown.details.fleetFuel.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Electricity</span>
                  <span>{breakdown.details.electricity.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Air Travel</span>
                  <span>{breakdown.details.airTravel.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ground Travel</span>
                  <span>{breakdown.details.groundTravel.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Waste</span>
                  <span>{breakdown.details.waste.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Historical Entries */}
        {entries.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Historical Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {entries.slice(0, 6).map(entry => (
                  <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="font-medium">{formatPeriodDisplay(entry.period)}</span>
                    <span className="text-green-600 font-semibold">{entry.total_co2e_tons.toFixed(2)} tons CO2e</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
