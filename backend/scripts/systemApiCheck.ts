import fetch from "node-fetch"

const BASE = "http://localhost:5000"

type TestResult = {
  name: string
  success: boolean
}

async function testEndpoint(name: string, url: string): Promise<TestResult> {

  try {

    console.log("\n--------------------------------")
    console.log(`Testing: ${name}`)
    console.log(`URL: ${url}`)

    const res = await fetch(url)

    console.log("Status:", res.status)

    const text = await res.text()

    try {

      const json = JSON.parse(text)

      if (Array.isArray(json)) {
        console.log("Response type: ARRAY")
        console.log("Items:", json.length)
      }

      else if (typeof json === "object") {
        console.log("Response type: OBJECT")
        console.log("Keys:", Object.keys(json))
      }

      console.log("JSON VALID")

      return { name, success: true }

    } catch {

      console.log("INVALID JSON RESPONSE")
      console.log(text.slice(0, 200))

      return { name, success: false }

    }

  } catch (err) {

    console.log("REQUEST FAILED")
    console.log(err)

    return { name, success: false }

  }

}

async function runChecks() {

  console.log("\n==============================")
  console.log("LAN TERA SYSTEM VALIDATION")
  console.log("==============================")

  const results: TestResult[] = []

  results.push(await testEndpoint(
    "Health Check",
    `${BASE}/health`
  ))

  results.push(await testEndpoint(
    "Orders API",
    `${BASE}/api/orders`
  ))

  results.push(await testEndpoint(
    "Retailer Queue",
    `${BASE}/api/retailers/queue`
  ))

  results.push(await testEndpoint(
    "Batch API",
    `${BASE}/api/batch`
  ))

  console.log("\n==============================")
  console.log("RESULT SUMMARY")
  console.log("==============================")

  results.forEach(r => {
    console.log(`${r.success ? "PASS" : "FAIL"}  ${r.name}`)
  })

}

runChecks()