import { Router } from "express";
import {
  cancelConversation,
  createConversation,
  getConversationMessages,
  listConversations,
  sendMessage,
} from "../controllers/chatController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/conversations", asyncHandler(listConversations));
router.post("/conversations", asyncHandler(createConversation));
router.get("/conversations/:conversationId", asyncHandler(getConversationMessages));
router.post("/conversations/:conversationId/messages", asyncHandler(sendMessage));
router.patch("/conversations/:conversationId/cancel", asyncHandler(cancelConversation));

export default router;
