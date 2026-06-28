import express from "express";
import {
  getProductReviews,
  submitReview,
  deleteReview,
  toggleHelpfulVote,
  getModerationReviews,
  moderateReview,
} from "../controllers/reviewController.js";
import userAuth from "../middleware/userAuth.js";
import adminAuth from "../middleware/adminAuth.js";
import reviewUpload from "../middleware/reviewUpload.js";

const reviewRouter = express.Router();

reviewRouter.post("/", userAuth, reviewUpload.array("media", 4), submitReview);
reviewRouter.get("/moderation", adminAuth, getModerationReviews);
reviewRouter.get("/moderation/pending", adminAuth, getModerationReviews);
reviewRouter.patch("/moderation/:reviewId", adminAuth, moderateReview);
reviewRouter.post("/:reviewId/helpful", userAuth, toggleHelpfulVote);
reviewRouter.get("/:productId", getProductReviews);
reviewRouter.delete("/:reviewId", userAuth, deleteReview);

export default reviewRouter;