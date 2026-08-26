import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getSummary, getStreaks, getHeatmap, getMoodCorrelation } from "../controllers/analyticsController";

const router = Router();
router.use(requireAuth);

router.get("/summary", getSummary);
router.get("/streaks", getStreaks);
router.get("/heatmap/:habitId", getHeatmap);
router.get("/mood-correlation", getMoodCorrelation);

export default router;
