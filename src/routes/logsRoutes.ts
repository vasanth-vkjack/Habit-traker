import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { listLogs, upsertLog, updateLog } from "../controllers/logsController";

const router = Router();
router.use(requireAuth);

router.get("/", listLogs);
router.post("/", upsertLog);
router.patch("/:id", updateLog);

export default router;
