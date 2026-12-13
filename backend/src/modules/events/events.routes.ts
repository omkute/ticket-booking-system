import { Router } from "express";
import { authMiddleware, requireAdmin } from "../../middleware/auth.js";
import * as controller from "./events.controller.js";
import * as bookingController from "../bookings/bookings.controller.js";

const router = Router();

router.use(authMiddleware);

router.get("/search", controller.search);
router.get("/", controller.list);
router.post("/", requireAdmin, controller.create);
router.post("/:id/book", bookingController.book);
router.post("/:id/add-seats", requireAdmin, bookingController.addSeats);
router.put("/:id", requireAdmin, controller.update);
router.delete("/:id", requireAdmin, controller.remove);

export default router;
