import type React from "react"
import type { Metadata } from "next"
import { Inter, Permanent_Marker } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import Footer from "@/components/footer" // Import the new Footer component

const inter = Inter({ subsets: ["latin"] })
const permanentMarker = Permanent_Marker({
  weight: "400", // Permanent Marker only has one weight
  subsets: ["latin"],
  variable: "--font-permanent-marker",
})

export const metadata: Metadata = {
  title: "yourprofile",
  description: "Create and mint your web3 profile card",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/yourprofile-logo.png" />
      </head>
      <body className={`${inter.className} ${permanentMarker.variable} bg-white text-black flex flex-col min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <div className="flex-grow flex flex-col">{children}</div>
          <Footer /> {/* Render the Footer component */}
        </ThemeProvider>
      </body>
    </html>
  )
}
