import { Router } from "express";
import { getInferenceLogs, ingestInferenceLog } from "../controllers/ingestionController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post("/inference", asyncHandler(ingestInferenceLog));
router.get("/inference", asyncHandler(getInferenceLogs));
router.get("/inference/:conversationId", asyncHandler(getInferenceLogs));

export default router;
