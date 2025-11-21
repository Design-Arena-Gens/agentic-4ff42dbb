import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Delivery Automation Agent',
  description: 'AI agent for automated delivery order processing',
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
