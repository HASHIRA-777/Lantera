"use client"

import { useEffect, useState } from "react"
import OrderCard from "@/components/orderCard"

export default function OrdersPage() {

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  // ===============================
  // FETCH ORDERS FROM BACKEND
  // ===============================

  useEffect(() => {

    const fetchOrders = async () => {

      try {

        const res = await fetch("http://localhost:5000/api/orders")

        const data = await res.json()

        setOrders(data)

      } catch (error) {

        console.error("Failed to fetch orders", error)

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

        {orders.map((order: any) => (

          <OrderCard key={order.id} order={order} />

        ))}

      </div>

    </div>

  )

}