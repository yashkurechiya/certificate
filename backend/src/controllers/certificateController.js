import { customAlphabet } from "nanoid";
import QRCode from "qrcode";
import Certificate from "../models/Certificate.js";

const makeId = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 10);

export async function createCertificate(req, res) {
  const { studentName, courseName, issueDate } = req.body;
  if (!studentName?.trim() || !courseName?.trim() || !issueDate) {
    return res.status(400).json({
      success: false,
      message: "studentName, courseName, and issueDate are required."
    });
  }

  const date = new Date(issueDate);
  if (Number.isNaN(date.getTime())) {
    return res.status(400).json({ success: false, message: "issueDate must be a valid date." });
  }

  let certificateId;
  let exists = true;
  while (exists) {
    certificateId = `STF-${makeId()}`;
    exists = await Certificate.exists({ certificateId });
  }

  const verificationUrl = `${process.env.PUBLIC_BASE_URL || "http://localhost:3000"}/verify/${certificateId}`;
  const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
    errorCorrectionLevel: "H", margin: 2, width: 320
  });

  const certificate = await Certificate.create({
    certificateId,
    studentNameSnapshot: studentName.trim(),
    courseNameSnapshot: courseName.trim(),
    issueDate: date,
    verificationUrl
  });

  return res.status(201).json({
    success: true,
    message: "Certificate issued successfully.",
    certificate: {
      certificateId: certificate.certificateId,
      studentName: certificate.studentNameSnapshot,
      courseName: certificate.courseNameSnapshot,
      issueDate: certificate.issueDate,
      status: certificate.status,
      verificationUrl,
      qrCodeDataUrl
    }
  });
}

export async function listCertificates(_req, res) {
  const certificates = await Certificate.find()
    .sort({ createdAt: -1 })
    .select("-__v")
    .lean();
  res.json({ success: true, count: certificates.length, certificates });
}

export async function revokeCertificate(req, res) {
  const { reason } = req.body;
  if (!reason?.trim()) {
    return res.status(400).json({ success: false, message: "A revocation reason is required." });
  }
  const certificate = await Certificate.findOneAndUpdate(
    { certificateId: req.params.certificateId.toUpperCase() },
    { status: "revoked", revokedAt: new Date(), revocationReason: reason.trim() },
    { new: true }
  );
  if (!certificate) {
    return res.status(404).json({ success: false, message: "Certificate not found." });
  }
  res.json({
    success: true,
    message: "Certificate revoked.",
    certificateId: certificate.certificateId,
    status: certificate.status
  });
}
