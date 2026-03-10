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
                <div className="mt-10 grid grid-cols-2 gap-6"><
                 className="mt-10 bg-white border border-slate-200 rounded-xl shadow-sm p-6"
               </div>
              <div className="mt-10 bg-white border border-slate-200 rounded-xl shadow-sm p-6">

  <h2 className="text-lg font-semibold text-slate-800 mb-4">
    Recent Activity
  </h2>

  <div className="space-y-3 text-sm text-slate-600">

    <div className="flex justify-between">
      <span>Order #1832 created</span>
      <span className="text-slate-400">2 min ago</span>
    </div>

    <div className="flex justify-between">
      <span>Batch B102 generated</span>
      <span className="text-slate-400">10 min ago</span>
    </div>

    <div className="flex justify-between">
      <span>Picklist completed</span>
      <span className="text-slate-400">25 min ago</span>
    </div>

    <div className="flex justify-between">
      <span>Dispatch sent to Guwahati</span>
      <span className="text-slate-400">1 hour ago</span>
    </div>

  </div>

</div>

<div className="mt-8 bg-white border border-slate-200 rounded-xl shadow-sm p-6">

  <h2 className="text-lg font-semibold text-slate-800 mb-4">
    Order Pipeline
  </h2>

  <div className="grid grid-cols-5 gap-6 text-center">

    <div className="bg-blue-50 p-4 rounded-lg">
      <p className="text-sm text-blue-600">NEW</p>
      <p className="text-xl font-semibold text-blue-700">5</p>
    </div>

    <div className="bg-indigo-50 p-4 rounded-lg">
      <p className="text-sm text-indigo-600">BATCHED</p>
      <p className="text-xl font-semibold text-indigo-700">3</p>
    </div>

    <div className="bg-amber-50 p-4 rounded-lg">
      <p className="text-sm text-amber-600">PICKING</p>
      <p className="text-xl font-semibold text-amber-700">2</p>
    </div>

    <div className="bg-green-50 p-4 rounded-lg">
      <p className="text-sm text-green-600">READY</p>
      <p className="text-xl font-semibold text-green-700">1</p>
    </div>

    <div className="bg-slate-100 p-4 rounded-lg">
      <p className="text-sm text-slate-600">DISPATCHED</p>
      <p className="text-xl font-semibold text-slate-700">12</p>
    </div>

  </div>

</div>

<div className="mt-8 bg-white border border-slate-200 rounded-xl shadow-sm p-6">

  <h2 className="text-lg font-semibold text-slate-800 mb-4">
    Dispatch Overview
  </h2>

  <div className="space-y-3 text-sm text-slate-700">

    <div className="flex justify-between">
      <span>Wellmed Pharmacy</span>
      <span className="text-slate-500">Taxi AS01AB1234</span>
    </div>

    <div className="flex justify-between">
      <span>HealthPlus Pharmacy</span>
      <span className="text-slate-500">Enroute • Guwahati</span>
    </div>

    <div className="flex justify-between">
      <span>Medicare Hub</span>
      <span className="text-slate-500">Ready for dispatch</span>
    </div>

  </div>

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