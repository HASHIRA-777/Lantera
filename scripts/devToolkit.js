"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const child_process_1 = require("child_process");
const run = (cmd) => {
    console.log(`\n▶ ${cmd}`);
    (0, child_process_1.execSync)(cmd, { stdio: "inherit" });
};
async function main() {
    console.log(`
==============================
  LANTERA DEV TOOLKIT
==============================
`);
    try {
        console.log("🧹 Resetting database...");
        run("npx prisma migrate reset --force");
        console.log("📦 Generating Prisma client...");
        run("npx prisma generate");
        console.log("📋 Generating picklist...");
        run(`npx ts-node scripts/generatePicklists.ts`);
        console.log("🧪 Running system audit...");
        run("npx ts-node scripts/systemFullCheck.ts");
        console.log(`
==============================
 DEV TOOLKIT COMPLETE
==============================
`);
    }
    catch (error) {
        console.error("❌ Toolkit failed:", error);
    }
}
main();
