import "./globals.css"
import NavBar from "@/components/NavBar"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <NavBar />
        <main className="pt-20 p-6">{children}</main>
      </body>
    </html>
  )
}
