'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart3, FileDown } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { formatPeriod, formatPeriodDisplay } from '@/lib/calculations'
import { EmissionEntry } from '@/types'
import Link from 'next/link'
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer'

// PDF styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottom: 2,
    borderBottomColor: '#22c55e',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottom: 1,
    borderBottomColor: '#eee',
  },
  label: {
    fontSize: 12,
    color: '#666',
  },
  value: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    marginTop: 10,
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    fontSize: 10,
    color: '#999',
    borderTop: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
})

export default function ReportsPage() {
  const [companyName, setCompanyName] = useState('Your Company')
  const [selectedPeriod, setSelectedPeriod] = useState<string>(formatPeriod(new Date()))
  const [entries, setEntries] = useState<EmissionEntry[]>([])
  const [loading, setLoading] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    loadEntries()
  }, [])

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

  async function generatePDF() {
    setLoading(true)

    const entry = entries.find(e => e.period === selectedPeriod)
    if (!entry) {
      alert('No data for selected period')
      setLoading(false)
      return
    }

    // Create PDF document
    const MyDocument = () => (
      <Document>
        <Page size="A4" style={styles.page}>
          <View style={styles.header}>
            <Text style={styles.title}>Carbon Emissions Report</Text>
            <Text style={styles.subtitle}>{companyName}</Text>
            <Text style={styles.subtitle}>Reporting Period: {formatPeriodDisplay(entry.period)}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Executive Summary</Text>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Greenhouse Gas Emissions</Text>
              <Text style={styles.totalValue}>{entry.total_co2e_tons.toFixed(2)} tons CO2e</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Emissions by Scope</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Scope 1 (Direct Emissions)</Text>
              <Text style={styles.value}>
                {(
                  ((entry.scope_1_natural_gas_therms || 0) * 11.7 +
                    (entry.scope_1_fleet_fuel_gallons || 0) * 19.6) /
                  2204.62
                ).toFixed(2)} tons CO2e
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Scope 2 (Electricity)</Text>
              <Text style={styles.value}>
                {(((entry.scope_2_electricity_kwh || 0) * 0.92) / 2204.62).toFixed(2)} tons CO2e
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Scope 3 (Indirect Emissions)</Text>
              <Text style={styles.value}>
                {(
                  ((entry.scope_3_air_travel_miles || 0) * 0.24 +
                    (entry.scope_3_ground_travel_miles || 0) * 0.79 +
                    (entry.scope_3_waste_tons || 0) * 1984) /
                  2204.62
                ).toFixed(2)} tons CO2e
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Detailed Breakdown</Text>
            {(entry.scope_1_natural_gas_therms || 0) > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>Natural Gas: {entry.scope_1_natural_gas_therms} therms</Text>
                <Text style={styles.value}>
                  {(((entry.scope_1_natural_gas_therms || 0) * 11.7) / 2204.62).toFixed(2)} tons CO2e
                </Text>
              </View>
            )}
            {(entry.scope_1_fleet_fuel_gallons || 0) > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>Fleet Fuel: {entry.scope_1_fleet_fuel_gallons} gallons</Text>
                <Text style={styles.value}>
                  {(((entry.scope_1_fleet_fuel_gallons || 0) * 19.6) / 2204.62).toFixed(2)} tons CO2e
                </Text>
              </View>
            )}
            {(entry.scope_2_electricity_kwh || 0) > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>Electricity: {entry.scope_2_electricity_kwh} kWh</Text>
                <Text style={styles.value}>
                  {(((entry.scope_2_electricity_kwh || 0) * 0.92) / 2204.62).toFixed(2)} tons CO2e
                </Text>
              </View>
            )}
            {(entry.scope_3_air_travel_miles || 0) > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>Air Travel: {entry.scope_3_air_travel_miles} miles</Text>
                <Text style={styles.value}>
                  {(((entry.scope_3_air_travel_miles || 0) * 0.24) / 2204.62).toFixed(2)} tons CO2e
                </Text>
              </View>
            )}
            {(entry.scope_3_ground_travel_miles || 0) > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>Ground Travel: {entry.scope_3_ground_travel_miles} miles</Text>
                <Text style={styles.value}>
                  {(((entry.scope_3_ground_travel_miles || 0) * 0.79) / 2204.62).toFixed(2)} tons CO2e
                </Text>
              </View>
            )}
            {(entry.scope_3_waste_tons || 0) > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>Waste to Landfill: {entry.scope_3_waste_tons} tons</Text>
                <Text style={styles.value}>
                  {(((entry.scope_3_waste_tons || 0) * 1984) / 2204.62).toFixed(2)} tons CO2e
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Methodology</Text>
            <Text style={styles.label}>
              Calculations use standard emission factors from the U.S. Environmental Protection Agency (EPA)
              and the UK Department for Environment, Food & Rural Affairs (DEFRA). CO2e values represent
              carbon dioxide equivalent emissions in metric tons.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text>Generated by CarbonSense on {new Date().toLocaleDateString()}</Text>
            <Text>Report complies with basic GHG Protocol accounting principles</Text>
          </View>
        </Page>
      </Document>
    )

    // Generate and download PDF
    const blob = await pdf(<MyDocument />).toBlob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${companyName.replace(/\s+/g, '_')}_Emissions_${entry.period}.pdf`
    link.click()

    setLoading(false)
  }

  const periods = Array.from({ length: 12 }, (_, i) => {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    return formatPeriod(date)
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-green-600" />
            <span className="text-xl font-bold">CarbonSense</span>
          </Link>
          <nav className="flex gap-4 items-center">
            <Link href="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Generate Report</h1>
          <p className="text-gray-600">Create a professional PDF emissions report</p>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Report Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Your Company Name"
                />
              </div>

              <div>
                <Label>Reporting Period</Label>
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

              <Button onClick={generatePDF} disabled={loading} className="w-full" size="lg">
                <FileDown className="w-4 h-4 mr-2" />
                {loading ? 'Generating PDF...' : 'Download PDF Report'}
              </Button>

              {entries.find(e => e.period === selectedPeriod) ? (
                <div className="bg-green-50 border border-green-200 rounded p-4">
                  <p className="text-sm text-green-800">
                    ✓ Emissions data found for {formatPeriodDisplay(selectedPeriod)}
                  </p>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                  <p className="text-sm text-yellow-800">
                    ⚠ No emissions data for {formatPeriodDisplay(selectedPeriod)}. Please enter data in the{' '}
                    <Link href="/dashboard" className="underline">
                      dashboard
                    </Link>{' '}
                    first.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {entries.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Available Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {entries.map(entry => (
                    <div
                      key={entry.id}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded hover:bg-gray-100 cursor-pointer"
                      onClick={() => setSelectedPeriod(entry.period)}
                    >
                      <span className="font-medium">{formatPeriodDisplay(entry.period)}</span>
                      <span className="text-green-600 font-semibold">
                        {entry.total_co2e_tons.toFixed(2)} tons CO2e
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
