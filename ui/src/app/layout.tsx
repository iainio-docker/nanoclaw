import type { Metadata } from 'next'
import './globals.css'
import { EventBusMount } from '@/components/shell/EventBusMount'

export const metadata: Metadata = {
  title: 'NanoClaw',
  description: 'AI assistant dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 text-white antialiased">
        <div id="vanta-bg" className="fixed inset-0 -z-10 bg-zinc-950" />
        <EventBusMount />
        {children}
      </body>
    </html>
  )
}
