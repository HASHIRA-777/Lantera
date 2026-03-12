const fetch = require("node-fetch")

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

async function runDiagnostics() {

  console.log("====================================")
  console.log("LAN TERA SYSTEM DIAGNOSTICS")
  console.log("====================================\n")

  console.log("1️⃣ Checking API URL...")
  console.log("API:", API)

  try {

    const res = await fetch(`${API}/api/orders`)

    console.log("\n2️⃣ Backend Response Status:", res.status)

    const text = await res.text()

    console.log("\n3️⃣ Raw Response:\n")
    console.log(text)

    try {

      const json = JSON.parse(text)

      console.log("\n4️⃣ JSON parsed successfully")
      console.log("Orders count:", json.length)

    } catch (err) {

      console.log("\n❌ Response is NOT valid JSON")
      console.log("This means the backend returned HTML or an error page.")

    }

  } catch (err) {

    console.log("\n❌ Cannot reach backend")
    console.log(err.message)

  }

}

runDiagnostics()