import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getMe, updateMe, updateSettings, exportData, deleteAccount } from "../controllers/userController";

const router = Router();
router.use(requireAuth);

router.get("/me", getMe);
router.patch("/me", updateMe);
router.patch("/settings", updateSettings);
router.get("/export", exportData);
router.delete("/me", deleteAccount);

export default router;