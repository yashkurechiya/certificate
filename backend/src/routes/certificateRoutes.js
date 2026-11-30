import { Router } from "express";
import { createCertificate, listCertificates, revokeCertificate } from "../controllers/certificateController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();
router.use(requireAdmin);
router.post("/", createCertificate);
router.get("/", listCertificates);
router.patch("/:certificateId/revoke", revokeCertificate);
export default router;
