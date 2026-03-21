import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <title>Mount Olympus | Digital Pantheon</title>
        <meta name="description" content="Mount Olympus - Divine AI Agent Management System" />
        {/* Cinzel Font - Classical Greek Typography */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Cinzel+Decorative:wght@400;700;900&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className="min-h-screen marble-dark">
        {children}
      </body>
    </html>
  )
}
