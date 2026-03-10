import Topbar from "@/components/topbar"
import Sidebar from "@/components/sidebar"

import {
  ClipboardList,
  ListChecks,
  Truck,
  ShoppingCart,
  Package,
  CheckCircle,
  Clock,
  Send
} from "lucide-react"

export default function Home() {
  return (
    <div className="flex h-screen bg-slate-100">

      {/* SIDEBAR */}
      <Sidebar />

      <div className="flex-1 flex flex-col">

        {/* TOPBAR */}
        <Topbar />

        <main className="flex-1 overflow-y-auto p-10">

          <div className="max-w-7xl mx-auto">

            {/* PAGE TITLE */}
            <h1 className="text-2xl font-semibold text-slate-800 mb-8">
              Dashboard
            </h1>

            {/* ===============================
               TOP METRICS
            =============================== */}

            <div className="grid grid-cols-4 gap-6 mb-10">

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Orders Waiting</p>
                  <p className="text-3xl font-semibold text-slate-800">3</p>
                </div>
                <ShoppingCart className="text-slate-400" size={26} />
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Picklists Pending</p>
                  <p className="text-3xl font-semibold text-slate-800">2</p>
                </div>
                <ListChecks className="text-slate-400" size={26} />
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Dispatch Ready</p>
                  <p className="text-3xl font-semibold text-slate-800">1</p>
                </div>
                <Truck className="text-slate-400" size={26} />
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Orders Today</p>
                  <p className="text-3xl font-semibold text-slate-800">18</p>
                </div>
                <ClipboardList className="text-slate-400" size={26} />
              </div>

            </div>

            {/* ===============================
               SECOND ROW
            =============================== */}

            <div className="grid grid-cols-5 gap-6">

              {/* RECENT ACTIVITY */}

              <div className="col-span-3 bg-white border border-slate-200 rounded-xl shadow-sm p-6">

                <h2 className="text-lg font-semibold text-slate-800 mb-6">
                  Recent Activity
                </h2>

                <div className="space-y-4 text-sm text-slate-600">

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <Package size={18} className="text-slate-400" />
                      Order #1832 created
                    </div>
                    <span className="text-slate-400">2 min ago</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <ClipboardList size={18} className="text-slate-400" />
                      Batch B102 generated
                    </div>
                    <span className="text-slate-400">10 min ago</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <CheckCircle size={18} className="text-green-500" />
                      Picklist completed
                    </div>
                    <span className="text-slate-400">25 min ago</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <Send size={18} className="text-blue-500" />
                      Dispatch sent to Guwahati
                    </div>
                    <span className="text-slate-400">1 hour ago</span>
                  </div>

                </div>

              </div>

              {/* ORDER PIPELINE */}

              <div className="col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm p-6">

                <h2 className="text-lg font-semibold text-slate-800 mb-6">
                  Order Pipeline
                </h2>

                <div className="flex justify-between items-center">

                  <div className="bg-blue-50 px-4 py-3 rounded-lg text-center min-w-[70px]">
                    <p className="text-xs text-blue-600">NEW</p>
                    <p className="text-lg font-semibold text-blue-700">5</p>
                  </div>

                  <div className="bg-indigo-50 px-4 py-3 rounded-lg text-center min-w-[70px]">
                    <p className="text-xs text-indigo-600">BATCHED</p>
                    <p className="text-lg font-semibold text-indigo-700">3</p>
                  </div>

                  <div className="bg-amber-50 px-4 py-3 rounded-lg text-center min-w-[70px]">
                    <p className="text-xs text-amber-600">PICKING</p>
                    <p className="text-lg font-semibold text-amber-700">2</p>
                  </div>

                  <div className="bg-green-50 px-4 py-3 rounded-lg text-center min-w-[70px]">
                    <p className="text-xs text-green-600">READY</p>
                    <p className="text-lg font-semibold text-green-700">1</p>
                  </div>

                  <div className="bg-slate-100 px-4 py-3 rounded-lg text-center min-w-[70px]">
                    <p className="text-xs text-slate-600">DISPATCHED</p>
                    <p className="text-lg font-semibold text-slate-700">12</p>
                  </div>

                </div>

              </div>

            </div>

            {/* ===============================
               DISPATCH OVERVIEW
            =============================== */}

            <div className="mt-10 bg-white border border-slate-200 rounded-xl shadow-sm p-6">

              <h2 className="text-lg font-semibold text-slate-800 mb-5">
                Dispatch Overview
              </h2>

              <div className="space-y-4 text-sm text-slate-700">

                <div className="flex justify-between items-center">
                  <span>Wellmed Pharmacy</span>
                  <div className="flex items-center gap-2 text-slate-500">
                    <Truck size={16} />
                    Taxi AS01AB1234
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span>HealthPlus Pharmacy</span>
                  <div className="flex items-center gap-2 text-slate-500">
                    <Clock size={16} />
                    Enroute • Guwahati
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span>Medicare Hub</span>
                  <div className="flex items-center gap-2 text-slate-500">
                    <CheckCircle size={16} />
                    Ready for dispatch
                  </div>
                </div>

              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  )
}