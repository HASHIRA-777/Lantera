"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/api"

export default function PicklistsPage() {

  const [picklists, setPicklists] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    try {

      // 1️⃣ get all batches
      const batches = await apiFetch("/batches")

      const allPicklists: any[] = []

      // 2️⃣ fetch picklist per batch
      for (const batch of batches) {

        try {
          const items = await apiFetch(`/picklist/${batch.id}`)

          if (Array.isArray(items) && items.length > 0) {
            allPicklists.push({
              batchId: batch.id,
              items
            })
          }

        } catch (err) {
          console.log("No picklist for batch:", batch.id)
        }
      }

      setPicklists(allPicklists)

    } catch (err) {
      console.error(err)
    }

    setLoading(false)
  }

  if (loading) return <p>Loading picklists...</p>

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-semibold">Picklists</h1>

      {picklists.length === 0 && (
        <p className="text-slate-500">
          No picklists yet
        </p>
      )}

      {picklists.map((p, idx) => (
        <div key={idx} className="bg-white p-4 border rounded">

          <p className="font-semibold mb-2">
            Batch: {p.batchId}
          </p>

          {p.items.map((item:any) => (
            <div key={item.id} className="text-sm flex justify-between">
              <span>{item.product?.name}</span>
              <span>{item.requiredQty}</span>
            </div>
          ))}

        </div>
      ))}

    </div>
  )
}