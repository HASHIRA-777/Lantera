"use client"

import Link from "next/link"
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  Truck,
  Archive
} from "lucide-react"

export default function Sidebar() {

  const item =
    "flex items-center gap-3 p-2 rounded hover:bg-slate-100 cursor-pointer text-slate-700"

  return (

    <div className="w-60 h-screen bg-white border-r border-slate-200 p-5">

      {/* LOGO */}

      <h1 className="text-xl font-semibold mb-8">
        Lantera
      </h1>

      {/* NAVIGATION */}

      <div className="space-y-3 text-sm">

        {/* DASHBOARD */}

        <Link href="/" className={item}>
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        {/* ORDERS */}

        <Link href="/orders" className={item}>
          <ShoppingCart size={18} />
          Orders
        </Link>

        {/* BATCHES */}

        <Link href="/batches" className={item}>
          <Package size={18} />
          Batches
        </Link>

        {/* PICKLISTS */}

        <Link href="/picklists" className={item}>
          <Boxes size={18} />
          Picklists
        </Link>

        {/* DISPATCH */}

        <Link href="/dispatch" className={item}>
          <Truck size={18} />
          Dispatch
        </Link>

        {/* INVENTORY */}

        <Link href="/inventory" className={item}>
          <Archive size={18} />
          Inventory
        </Link>

      </div>

    </div>

  )
}