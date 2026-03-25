import jwt from "jsonwebtoken";

const token = jwt.sign(
  {
    userId: "u1",
    role: "DISTRIBUTOR",
    distributorId: "default-distributor-1"
  },
  "your-secret-key", // ⚠️ replace this
  { expiresIn: "7d" }
);

console.log("TOKEN:\n", token);