"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/api"

export default function OrdersPage() {

  const [orders, setOrders] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("ALL")
  const [loading, setLoading] = useState(true)

  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  const loadOrders = async () => {

    try {

      const data = await apiFetch("/orders")

      if (Array.isArray(data)) {
        setOrders(data)
        setFiltered(data)
      }

    } catch (err) {
      console.error(err)
    }

    setLoading(false)

  }

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {

    let results = [...orders]

    if (filter !== "ALL") {
      results = results.filter(o => o.status === filter)
    }

    if (search) {

      const s = search.toLowerCase()

      results = results.filter(o =>
        o.id?.toLowerCase().includes(s) ||
        o.retailer?.name?.toLowerCase().includes(s) ||
        o.items?.some((i:any)=>
          i.product?.name?.toLowerCase().includes(s)
        )
      )

    }

    setFiltered(results)

  }, [search, filter, orders])

  const updateStatus = async (id:string,status:string)=>{

    await apiFetch(`/orders/${id}/status`,{
      method:"PATCH",
      body:JSON.stringify({status})
    })

    loadOrders()

  }

  if (loading) return <p>Loading orders...</p>

  const pending = orders.filter(o=>o.status==="ORDER_PLACED")
  const approved = orders.filter(o=>o.status==="APPROVED")
  const rejected = orders.filter(o=>o.status==="REJECTED")

  return (

    <div className="space-y-8">

      <div className="flex justify-between items-center">

        <h1 className="text-2xl font-semibold">
          Orders
        </h1>

        <div className="flex gap-3">

          <input
            placeholder="Search orders, retailers, products..."
            value={search}
            onChange={(e)=>setSearch(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          />

          <select
            value={filter}
            onChange={(e)=>setFilter(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          >
            <option value="ALL">All</option>
            <option value="ORDER_PLACED">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

        </div>

      </div>

      <div className="grid grid-cols-3 gap-4">

        <div className="bg-white p-4 border rounded">
          <p className="text-sm text-slate-500">Pending</p>
          <p className="text-xl font-semibold">{pending.length}</p>
        </div>

        <div className="bg-white p-4 border rounded">
          <p className="text-sm text-slate-500">Approved</p>
          <p className="text-xl font-semibold">{approved.length}</p>
        </div>

        <div className="bg-white p-4 border rounded">
          <p className="text-sm text-slate-500">Rejected</p>
          <p className="text-xl font-semibold">{rejected.length}</p>
        </div>

      </div>

      <div className="space-y-4">

        {filtered.map(order => (

          <div
            key={order.id}
            className="bg-white border rounded-lg p-4"
          >

            <div className="flex justify-between">

              <div>

                <p className="font-medium">
                  Retailer: {order.retailer?.name}
                </p>

                <p className="text-sm text-slate-500">
                  Order ID: {order.id}
                </p>

                <p className="text-sm text-slate-500">
                  Total: ₹{order.totalValue}
                </p>

              </div>

              <div className="flex gap-2">

                <button
                  onClick={()=>setSelectedOrder(order)}
                  className="px-3 py-1 bg-slate-200 rounded"
                >
                  View
                </button>

                {order.status === "ORDER_PLACED" && (

                  <>
                    <button
                      onClick={()=>updateStatus(order.id,"APPROVED")}
                      className="px-3 py-1 bg-green-600 text-white rounded"
                    >
                      Approve
                    </button>

                    <button
                      onClick={()=>updateStatus(order.id,"REJECTED")}
                      className="px-3 py-1 bg-red-600 text-white rounded"
                    >
                      Reject
                    </button>
                  </>

                )}

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>

  )

}