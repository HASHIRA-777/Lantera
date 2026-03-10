"use client"

import { useState } from "react"

type OrderItem = {
  name: string
  qty: number
}

type Order = {
  id: number
  retailer: string
  value: number
  items: OrderItem[]
}

export default function OrderCard({ order }: { order: Order }) {

  const [expanded, setExpanded] = useState(false)

  const buttonStyle =
    "px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition"

  return (

    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition">

      <div className="flex justify-between items-center">

        <div>
          <p className="font-semibold text-slate-800">
            Order #{order.id}
          </p>

          <p className="text-sm text-slate-500">
            {order.retailer}
          </p>
        </div>

        <div className="text-right">

          <p className="font-semibold text-slate-800">
            ₹{order.value}
          </p>

          <p className="text-sm text-slate-500">
            {order.items.length} items
          </p>

        </div>

      </div>

      <div className="flex gap-3 mt-4">

        <button className={buttonStyle}>
          Create Batch
        </button>

        <button className={buttonStyle}>
          View Order
        </button>

        <button
          className="text-sm text-slate-600 hover:text-slate-900"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Hide Items" : "Show Items"}
        </button>

      </div>

      {expanded && (

        <div className="mt-4 border-t border-slate-200 pt-4 space-y-2">

          {order.items.map((item, index) => (

            <div
              key={index}
              className="flex justify-between text-sm text-slate-700"
            >

              <span>{item.name}</span>
              <span>x{item.qty}</span>

            </div>

          ))}

        </div>

      )}

    </div>

  )
}