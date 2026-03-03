import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'CarbonSense - Simple Emissions Reporting for SMBs',
  description: 'Track your carbon footprint and generate professional emissions reports in minutes. Built for small businesses.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
