"use client"

import { useEffect, useState } from "react"

const API =
  "https://opulent-space-spoon-rv96vvwgxgxc569w-5000.app.github.dev/api"

export default function BatchesPage() {

  const [orders, setOrders] = useState<any[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  const loadOrders = async () => {

    try {

      const res = await fetch(`${API}/orders`, {
        headers: {
          "x-distributor-id": "test-distributor"
        }
      })

      const data = await res.json()

      if (Array.isArray(data)) {

        const approved = data.filter(
          (o: any) => o.status === "APPROVED" && !o.batchId
        )

        setOrders(approved)

      }

    } catch (err) {

      console.error("Order loading error:", err)

    }

    setLoading(false)

  }

  useEffect(() => {
    loadOrders()
  }, [])

  const toggleSelect = (id: string) => {

    if (selected.includes(id)) {
      setSelected(selected.filter(o => o !== id))
    } else {
      setSelected([...selected, id])
    }

  }

  const createBatch = async () => {

    if (selected.length === 0) {
      alert("Select at least one order")
      return
    }

    try {

      const res = await fetch(`${API}/batch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-distributor-id": "test-distributor"
        },
        body: JSON.stringify({
          orderIds: selected
        })
      })

      if (!res.ok) {

        const text = await res.text()

        console.error("Batch creation failed:", text)

        alert("Batch creation failed")

        return

      }

      const data = await res.json()

      console.log("Batch created:", data)

      alert("Batch created successfully")

      setSelected([])

      loadOrders()

    } catch (err) {

      console.error("Batch request failed:", err)

      alert("Network error while creating batch")

    }

  }

  if (loading) {
    return (
      <p className="text-slate-500">
        Loading approved orders...
      </p>
    )
  }

  return (

    <div className="space-y-6">

      <h1 className="text-2xl font-semibold text-slate-800">
        Batches
      </h1>

      {orders.length === 0 && (
        <p className="text-slate-500">
          No approved orders available
        </p>
      )}

      {orders.length > 0 && (

        <div className="space-y-4">

          {orders.map(order => (

            <div
              key={order.id}
              className="bg-white border rounded-lg p-4 flex justify-between items-center"
            >

              <div>

                <p className="font-medium">
                  Retailer: {order.retailer?.name}
                </p>

                <p className="text-sm text-slate-500">
                  Items: {order.items?.length}
                </p>

                <p className="text-sm text-slate-500">
                  Total: ₹{order.totalValue}
                </p>

              </div>

              <input
                type="checkbox"
                checked={selected.includes(order.id)}
                onChange={() => toggleSelect(order.id)}
              />

            </div>

          ))}

        </div>

      )}

      {orders.length > 0 && (

        <button
          onClick={createBatch}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Create Batch
        </button>

      )}

    </div>

  )

}