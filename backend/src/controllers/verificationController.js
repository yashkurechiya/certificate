import Certificate from "../models/Certificate.js";

export async function verifyCertificate(req, res) {
  const certificateId = String(req.params.certificateId || "").trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,64}$/.test(certificateId)) {
    return res.status(400).json({
      success: false, status: "invalid_request", message: "Enter a valid certificate ID."
    });
  }

  const certificate = await Certificate.findOne({ certificateId }).lean();
  if (!certificate) {
    return res.status(404).json({
      success: false, status: "not_found", message: "No certificate was found with this number."
    });
  }

  const publicDetails = {
    certificateId: certificate.certificateId,
    studentName: certificate.studentNameSnapshot,
    courseName: certificate.courseNameSnapshot,
    instituteName: certificate.instituteNameSnapshot,
    issueDate: certificate.issueDate,
    status: certificate.status
  };

  if (certificate.status === "revoked") {
    return res.status(200).json({
      success: true,
      status: "revoked",
      message: "This certificate has been revoked by the issuing institute.",
      certificate: { ...publicDetails, revokedAt: certificate.revokedAt, revocationReason: certificate.revocationReason }
    });
  }

  return res.status(200).json({
    success: true,
    status: "valid",
    message: "Certificate successfully verified.",
    certificate: publicDetails
  });
}
