"use client"

import { useEffect, useState } from "react"
import OrderCard from "@/components/orderCard"

export default function OrdersPage() {

  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // ===============================
  // FETCH ORDERS FROM BACKEND
  // ===============================

  useEffect(() => {

    const fetchOrders = async () => {

      try {

        const API = process.env.NEXT_PUBLIC_API_URL

        console.log("API URL:", API)

        const res = await fetch(`${API}/api/orders`)

        if (!res.ok) {
          throw new Error(`API failed: ${res.status}`)
        }

        const data = await res.json()

        // Transform backend structure → UI structure
        const formattedOrders = data.map((order: any) => ({
          id: order.id,
          retailer: order.retailer?.name || "Unknown Retailer",
          value: order.totalValue,
          status: order.status,
          items: order.items.map((item: any) => ({
            name: item.productId,
            qty: item.quantity
          }))
        }))

        setOrders(formattedOrders)

      } catch (error) {

        console.error("Failed to fetch orders:", error)

      } finally {

        setLoading(false)

      }

    }

    fetchOrders()

  }, [])

  // ===============================
  // LOADING STATE
  // ===============================

  if (loading) {
    return <div className="text-slate-500">Loading orders...</div>
  }

  // ===============================
  // PAGE UI
  // ===============================

  return (

    <div className="max-w-6xl mx-auto">

      <h1 className="text-2xl font-semibold text-slate-800 mb-8">
        Orders
      </h1>

      <div className="space-y-5">

        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}

      </div>

    </div>

  )

}