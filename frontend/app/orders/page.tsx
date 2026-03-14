"use client"

import { useEffect, useState } from "react"

const API = "/api"

export default function OrdersPage() {

  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {

    const loadOrders = async () => {

      try {

        const res = await fetch(`${API}/orders`)

        if (!res.ok) {
          throw new Error(`API error: ${res.status}`)
        }

        const data = await res.json()

        if (Array.isArray(data)) {
          setOrders(data)
        }

      } catch (err:any) {

        console.error(err)
        setError("Failed to load orders")

      } finally {

        setLoading(false)

      }

    }

    loadOrders()

  }, [])

  return (

    <div>

      <h1 className="text-2xl font-semibold mb-6">
        Orders
      </h1>

      <div className="bg-white rounded-lg border border-slate-200 p-6">

        {loading && (
          <p className="text-slate-500">Loading orders...</p>
        )}

        {error && (
          <p className="text-red-500">{error}</p>
        )}

        {!loading && !error && orders.length === 0 && (
          <p className="text-slate-500">
            No orders available
          </p>
        )}

        {!loading && orders.length > 0 && (

          <div className="space-y-4">

            {orders.map((order:any) => (

              <div
                key={order.id}
                className="border p-4 rounded-lg hover:bg-slate-50 transition"
              >

                <p className="font-medium">
                  Retailer: {order.retailer?.name || "Unknown"}
                </p>

                <p className="text-sm text-slate-500">
                  Status: {order.status}
                </p>

                <p className="text-sm text-slate-500">
                  Items: {order.items?.length || 0}
                </p>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>

  )

}