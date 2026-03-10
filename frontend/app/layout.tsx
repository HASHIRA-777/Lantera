import "./globals.css"

export const metadata = {
  title: "Lantera",
  description: "Pharma distributor operations platform",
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