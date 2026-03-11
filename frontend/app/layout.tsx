import "./globals.css"

import Sidebar from "@/components/sidebar"
import Topbar from "@/components/topbar"

export const metadata = {
  title: "Lantera",
  description: "Pharmaceutical distribution operating system"
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {

  return (
    <html lang="en">

      <body>

        {/* ===============================
           MAIN APPLICATION LAYOUT
        =============================== */}

        <div className="flex h-screen bg-slate-100">

          {/* ===============================
             SIDEBAR
          =============================== */}

          <Sidebar />

          {/* ===============================
             MAIN CONTENT AREA
          =============================== */}

          <div className="flex-1 flex flex-col">

            {/* ===============================
               TOPBAR
            =============================== */}

            <Topbar />

            {/* ===============================
               PAGE CONTENT
            =============================== */}

            <main className="flex-1 overflow-y-auto p-10">
              {children}
            </main>

          </div>

        </div>

      </body>

    </html>
  )
}