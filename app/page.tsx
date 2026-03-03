'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BarChart3, FileText, Zap, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-green-600" />
            <span className="text-xl font-bold">CarbonSense</span>
          </div>
          <nav className="flex gap-4 items-center">
            <Link href="/dashboard">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/dashboard">
              <Button>Start Free Trial</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
          Stop Losing Deals Over<br />Emissions Reporting
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Enterprise customers want your carbon footprint.<br />
          Give it to them in 5 minutes.
        </p>
        <Link href="/dashboard">
          <Button size="lg" className="text-lg px-8 py-6">
            Start Tracking Free →
          </Button>
        </Link>
        <p className="text-sm text-gray-500 mt-4">
          Free for first month, then $49/month
        </p>
      </section>

      {/* Problem Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Sound Familiar?</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card>
            <CardContent className="pt-6">
              <div className="text-red-500 mb-4">❌</div>
              <p className="text-gray-700">
                <strong>Customer RFPs</strong> ask for carbon data — you're scrambling with spreadsheets
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-red-500 mb-4">❌</div>
              <p className="text-gray-700">
                <strong>Procurement portals</strong> require emissions reports to stay on approved vendor lists
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-red-500 mb-4">❌</div>
              <p className="text-gray-700">
                <strong>Enterprise platforms</strong> cost $5k+/year — way too much for a small team
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Solution Section */}
      <section className="bg-green-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            CarbonSense is the simple emissions tracker for SMBs
          </h2>
          <p className="text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto">
            Track your monthly emissions (electricity, fuel, travel, waste), get a professional PDF report,
            and send it to customers in minutes — not hours.
          </p>
          <p className="text-center text-lg font-semibold text-gray-700">
            No consultants. No complex setup. Just simple tracking + reporting.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">1. Enter Your Data</h3>
            <p className="text-gray-600">
              Monthly electricity, fuel, travel (5 minutes)
            </p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">2. See Your Footprint</h3>
            <p className="text-gray-600">
              Dashboard shows CO2e totals + breakdown by category
            </p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">3. Send the Report</h3>
            <p className="text-gray-600">
              Generate a PDF report to share with customers/procurement
            </p>
          </div>
        </div>
      </section>

      {/* Trust Signals */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-sm">Uses EPA & IPCC emission factors</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-sm">Compliant with GHG Protocol basics</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-sm">Simple, affordable pricing</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-2">Starter Plan</h3>
              <div className="text-4xl font-bold mb-4">
                $49<span className="text-lg text-gray-600">/month</span>
              </div>
              <ul className="text-left space-y-3 mb-6">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  <span>Track Scope 1, 2, and basic Scope 3 emissions</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  <span>Unlimited monthly entries</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  <span>PDF report generation</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  <span>12-month trend charts</span>
                </li>
              </ul>
              <Link href="/dashboard">
                <Button className="w-full" size="lg">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>© 2026 CarbonSense. Built for small businesses tackling the carbon reporting challenge.</p>
        </div>
      </footer>
    </div>
  )
}
