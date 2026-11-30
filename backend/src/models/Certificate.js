import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema({
  certificateId: { type: String, required: true, unique: true, index: true },
  studentNameSnapshot: { type: String, required: true, trim: true },
  courseNameSnapshot: { type: String, required: true, trim: true },
  instituteNameSnapshot: { type: String, default: "Steadfast English Spoken Coaching" },
  issueDate: { type: Date, required: true },
  status: { type: String, enum: ["valid", "revoked"], default: "valid" },
  verificationUrl: { type: String, required: true },
  revokedAt: Date,
  revocationReason: String,
  issuedBy: { type: String, default: "Demo Admin" }
}, { timestamps: true });

export default mongoose.model("Certificate", certificateSchema);
