import Topbar from "@/components/topbar"
import Sidebar from "@/components/sidebar"

export default function Home() {
  return (
    <div className="flex h-screen bg-slate-100">

      <Sidebar />

      <div className="flex-1 flex flex-col">

        <Topbar />

        <main className="flex-1 overflow-y-auto p-10">

          <div className="max-w-6xl mx-auto">

            <h1 className="text-2xl font-semibold text-slate-800 mb-8">
              Dashboard
            </h1>

            <div className="grid grid-cols-4 gap-6">

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm text-slate-500 mb-2">
                  Orders Waiting
                </p>
                <p className="text-3xl font-semibold text-slate-800">
                  3
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm text-slate-500 mb-2">
                  Picklists Pending
                </p>
                <p className="text-3xl font-semibold text-slate-800">
                  2
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm text-slate-500 mb-2">
                  Dispatch Ready
                </p>
                <p className="text-3xl font-semibold text-slate-800">
                  1
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm text-slate-500 mb-2">
                  Orders Today
                </p>
                <p className="text-3xl font-semibold text-slate-800">
                  18
                </p>
              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  )
}