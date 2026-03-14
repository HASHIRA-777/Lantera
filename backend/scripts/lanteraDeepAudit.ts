import fetch from "node-fetch"

const BASE = "http://localhost:5000"

type Result = {
  name: string
  success: boolean
  message?: string
}

async function testEndpoint(name: string, url: string): Promise<Result> {

  try {

    const res = await fetch(url)

    const text = await res.text()

    try {

      const json: any = JSON.parse(text)

      return {
        name,
        success: true,
        message: `JSON OK (${Array.isArray(json) ? "array" : "object"})`
      }

    } catch {

      return {
        name,
        success: false,
        message: "Invalid JSON response"
      }

    }

  } catch {

    return {
      name,
      success: false,
      message: "Request failed"
    }

  }

}

async function checkOrders(): Promise<Result> {

  try {

    const res = await fetch(`${BASE}/api/orders`)
    const orders: any = await res.json()

    if (!Array.isArray(orders)) {
      return { name: "Orders structure", success: false }
    }

    if (orders.length === 0) {
      return { name: "Orders exist", success: false }
    }

    const order = orders[0]

    if (!order.items || order.items.length === 0) {
      return { name: "Order items", success: false }
    }

    return { name: "Orders integrity", success: true }

  } catch {

    return { name: "Orders integrity", success: false }

  }

}

async function simulateWorkflow(): Promise<Result> {

  try {

    const res = await fetch(`${BASE}/api/retailers/queue`)
    const data: any = await res.json()

    if (!data.queue || data.queue.length === 0) {

      return {
        name: "Workflow simulation",
        success: false,
        message: "Queue empty"
      }

    }

    return {
      name: "Workflow simulation",
      success: true,
      message: `Queue size: ${data.queue.length}`
    }

  } catch {

    return {
      name: "Workflow simulation",
      success: false
    }

  }

}

async function runAudit() {

  console.log("\n==============================")
  console.log("LANTERA DEEP SYSTEM AUDIT")
  console.log("==============================")

  const results: Result[] = []

  results.push(await testEndpoint("Health", `${BASE}/health`))
  results.push(await testEndpoint("Orders API", `${BASE}/api/orders`))
  results.push(await testEndpoint("Retailer Queue", `${BASE}/api/retailers/queue`))
  results.push(await testEndpoint("Batch API", `${BASE}/api/batch`))

  results.push(await checkOrders())

  results.push(await simulateWorkflow())

  console.log("\n----------- RESULTS -----------\n")

  results.forEach(r => {

    const status = r.success ? "PASS" : "FAIL"

    console.log(`${status}  ${r.name}`)

    if (r.message) {
      console.log(`     ${r.message}`)
    }

  })

  const failed = results.filter(r => !r.success)

  console.log("\n-------------------------------")

  if (failed.length === 0) {
    console.log("SYSTEM STATUS: HEALTHY")
  } else {
    console.log("SYSTEM STATUS: ISSUES DETECTED")
  }

}

runAudit()