import "dotenv/config";
import mongoose from "mongoose";
import Certificate from "../src/models/Certificate.js";

await mongoose.connect(process.env.MONGO_URI);
const certificateId = "STF-DEMO-2026-0001";
await Certificate.updateOne(
  { certificateId },
  {
    $set: {
      studentNameSnapshot: "Aarav Sharma",
      courseNameSnapshot: "English Speaking & Communication Skills",
      instituteNameSnapshot: "Steadfast English Spoken Coaching",
      issueDate: new Date("2026-11-29T00:00:00.000Z"),
      status: "valid",
      verificationUrl: `${process.env.PUBLIC_BASE_URL || "http://localhost:3000"}/verify/${certificateId}`
    }
  },
  { upsert: true }
);
console.log(`Seeded demo certificate: ${certificateId}`);
await mongoose.disconnect();
