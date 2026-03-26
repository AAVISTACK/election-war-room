import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import constituenciesRouter from "./constituencies";
import candidatesRouter from "./candidates";
import uploadRouter from "./upload";
import analyticsRouter from "./analytics";
import sentimentRouter from "./sentiment";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/constituencies", constituenciesRouter);
router.use("/candidates", candidatesRouter);
router.use("/upload", uploadRouter);
router.use("/analytics", analyticsRouter);
router.use("/sentiment", sentimentRouter);

export default router;
