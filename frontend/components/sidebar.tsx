import {
  LayoutDashboard,
  FileText,
  Boxes,
  ClipboardList,
  Truck,
  Warehouse
} from "lucide-react"

export default function Sidebar() {
  return (
    <div className="w-60 h-screen bg-white border-r border-slate-200 p-5">

      <h1 className="text-xl font-semibold mb-8">
        Lantera
      </h1>

      <div className="space-y-3 text-sm">

        <div className="flex items-center gap-3 p-2 rounded hover:bg-slate-100 cursor-pointer">
          <LayoutDashboard size={18} />
          Dashboard
        </div>

        <div className="flex items-center gap-3 p-2 rounded bg-slate-100 font-medium">
          <FileText size={18} />
          Orders
        </div>

        <div className="flex items-center gap-3 p-2 rounded hover:bg-slate-100 cursor-pointer">
          <Boxes size={18} />
          Batches
        </div>

        <div className="flex items-center gap-3 p-2 rounded hover:bg-slate-100 cursor-pointer">
          <ClipboardList size={18} />
          Picklists
        </div>

        <div className="flex items-center gap-3 p-2 rounded hover:bg-slate-100 cursor-pointer">
          <Truck size={18} />
          Dispatch
        </div>

        <div className="flex items-center gap-3 p-2 rounded hover:bg-slate-100 cursor-pointer">
          <Warehouse size={18} />
          Inventory
        </div>

      </div>

    </div>
  )
}