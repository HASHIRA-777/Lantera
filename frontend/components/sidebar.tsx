export default function Sidebar() {
  return (
    <div className="w-64 h-screen bg-white border-r border-slate-200 p-6 flex flex-col">

      {/* Logo / Title */}
      <div className="text-xl font-semibold mb-10 text-slate-800">
        Lantera
      </div>

      {/* Navigation */}
      <div className="flex flex-col gap-2 text-sm">

        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 cursor-pointer transition">
          <span>📊</span>
          <span>Dashboard</span>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-100 font-medium text-slate-900">
          <span>📦</span>
          <span>Orders</span>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 cursor-pointer transition">
          <span>🧾</span>
          <span>Batches</span>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 cursor-pointer transition">
          <span>📋</span>
          <span>Picklists</span>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 cursor-pointer transition">
          <span>🚚</span>
          <span>Dispatch</span>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 cursor-pointer transition">
          <span>📦</span>
          <span>Inventory</span>
        </div>

      </div>

      {/* Bottom space for future features */}
      <div className="mt-auto text-xs text-slate-400">
        Lantera v1
      </div>

    </div>
  )
}