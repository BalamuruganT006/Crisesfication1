import type { Metadata } from 'next'
import './brutal.css'

export const metadata: Metadata = {
  title: 'CRISIS RESPONSE // SYSTEM',
  description: 'National Emergency Response Management',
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