export default function InventoryPage() {

  return (

    <div>

      {/* PAGE TITLE */}

      <h1 className="text-2xl font-semibold mb-6">
        Inventory
      </h1>

      {/* CONTENT CARD */}

      <div className="bg-white border border-slate-200 rounded-lg p-6">

        <p className="text-slate-600">
          Product inventory will appear here.
        </p>

        <p className="text-sm text-slate-400 mt-2">
          Stock levels, batch expiry tracking, and warehouse locations will be displayed here.
        </p>

      </div>

    </div>

  )

}