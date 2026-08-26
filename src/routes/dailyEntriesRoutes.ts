import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { listDailyEntries, upsertDailyEntry } from "../controllers/dailyEntriesController";

const router = Router();
router.use(requireAuth);

router.get("/", listDailyEntries);
router.post("/", upsertDailyEntry);

export default router;
