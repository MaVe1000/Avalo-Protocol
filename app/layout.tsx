import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const _inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Avalo - Ayuda social programable',
  description: 'Distribución de asistencia social programable, transparente y resiliente sobre Stellar.',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: '#1a2744',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <div className="mx-auto min-h-screen max-w-md bg-background">
          {children}
        </div>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}
