import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listHabits,
  createHabit,
  updateHabit,
  archiveHabit,
  deleteHabit,
  reorderHabits,
} from "../controllers/habitsController";

const router = Router();
router.use(requireAuth);

router.get("/", listHabits);
router.post("/", createHabit);
router.patch("/reorder", reorderHabits);
router.patch("/:id", updateHabit);
router.patch("/:id/archive", archiveHabit);
router.delete("/:id", deleteHabit);

export default router;
