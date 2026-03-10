import Topbar from "@/components/topbar"
import Sidebar from "@/components/sidebar"
import OrderCard from "@/components/orderCard"

export default function OrdersPage() {

  const orders = [
  {
    id: 1832,
    retailer: "Wellmed Pharmacy",
    value: 4350,
    status: "NEW",
    items: [
      { name: "Dolo 650 Tablet", qty: 20 },
      { name: "Crocin Advance", qty: 10 }
    ]
  },
  {
    id: 1833,
    retailer: "HealthPlus Pharmacy",
    value: 2100,
    status: "BATCHED",
    items: [
      { name: "Azithral 500", qty: 5 },
      { name: "Crocin Advance", qty: 8 }
    ]
  }
]

  return (
    <div className="flex h-screen bg-slate-100">

      <Sidebar />

      <div className="flex-1 flex flex-col">

        <Topbar />

        <main className="flex-1 overflow-y-auto p-10">

          <div className="max-w-6xl mx-auto">

            <h1 className="text-2xl font-semibold text-slate-800 mb-8">
              Orders
            </h1>

            <div className="space-y-5">

              {orders.map(order => (
                <OrderCard key={order.id} order={order} />
              ))}

            </div>

          </div>

        </main>

      </div>

    </div>
  )
}