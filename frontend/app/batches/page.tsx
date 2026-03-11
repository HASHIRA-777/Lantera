import Topbar from "@/components/topbar"
import Sidebar from "@/components/sidebar"

export default function BatchesPage() {

  return (

    <div className="flex h-screen bg-slate-100">

      <Sidebar />

      <div className="flex-1 flex flex-col">

        <Topbar />

        <main className="p-10">

          <h1 className="text-2xl font-semibold text-slate-800">
            Batches
          </h1>

          <p className="text-slate-500 mt-2">
            Batch management will appear here.
          </p>

        </main>

      </div>

    </div>

  )

}