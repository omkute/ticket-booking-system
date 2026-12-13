import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.js";
import * as controller from "./bookings.controller.js";

const router = Router();
router.use(authMiddleware);
router.get("/me", controller.listMine);
router.post("/:id/cancel", controller.cancel);

export default router;
