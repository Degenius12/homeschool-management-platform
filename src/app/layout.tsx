import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LearnJoy Academy - Fun Homeschool Management',
  description: 'Transform your homeschool journey into an exciting adventure! Track progress, celebrate achievements, and stay Tennessee-compliant with our fun, family-friendly platform.',
  keywords: ['homeschool', 'education', 'Tennessee', 'TGTB', 'curriculum', 'compliance', 'learning', 'family'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Quicksand:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-quicksand">
        {children}
      </body>
    </html>
  )
}