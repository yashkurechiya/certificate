import { Router } from "express";
import { verifyCertificate } from "../controllers/verificationController.js";

const router = Router();
router.get("/:certificateId", verifyCertificate);
export default router;
