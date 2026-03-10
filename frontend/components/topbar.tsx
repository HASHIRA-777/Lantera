export default function Topbar() {
  return (
    <div className="w-full h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">

      {/* Left Section */}
      <div className="flex items-center gap-4">

        <button className="text-lg text-slate-600 hover:text-slate-900 transition">
          ☰
        </button>

        <span className="font-semibold text-slate-800 text-lg">
          Lantera
        </span>

      </div>

      {/* Search */}
      <div className="flex-1 flex justify-center">

        <input
          className="w-full max-w-md border border-slate-300 rounded-lg px-4 py-2 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Search orders, retailers..."
        />

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5 text-lg text-slate-600">

        <button className="hover:text-slate-900 transition">
          🔔
        </button>

        <button className="hover:text-slate-900 transition">
          👤
        </button>

      </div>

    </div>
  )
}