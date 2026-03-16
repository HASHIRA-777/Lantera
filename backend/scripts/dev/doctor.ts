import { execSync } from "child_process";

function runStep(name: string, command: string) {
  console.log(`\n🔍 ${name}\n`);

  try {
    execSync(command, { stdio: "inherit" });
    console.log(`\n✅ ${name} PASSED\n`);
  } catch (err) {
    console.log(`\n❌ ${name} FAILED\n`);
    process.exit(1);
  }
}

async function runDoctor() {

  console.log(`
==================================
🩺 LAN TERA SYSTEM DOCTOR
==================================
`);

  runStep(
    "Database + Schema Diagnostics",
    "npm run lantera:diagnose"
  );

  runStep(
    "API Endpoint Tests",
    "npm run lantera:test"
  );

  runStep(
    "Tenant Isolation Tests",
    "npm run lantera:tenants"
  );

  runStep(
    "Warehouse FEFO Tests",
    "npm run lantera:warehouse"
  );

  runStep(
   "System Data Integrity Checks",
   "npm run lantera:integrity"
  );
  
  runStep(
    "Full Order → Batch → Pick → Dispatch Flow",
    "npm run lantera:flow"
  );

  console.log(`
==================================
🎉 LAN TERA SYSTEM HEALTH: OK
==================================
`);
}

runDoctor();