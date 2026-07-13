import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import cartRouter from "./cart";
import checkoutRouter from "./checkout";
import ordersRouter from "./orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/cart", cartRouter);
router.use("/checkout", checkoutRouter);
router.use("/orders", ordersRouter);

export default router;
