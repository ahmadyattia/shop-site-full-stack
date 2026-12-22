import express from "express";
import verifyToken from "../middleware/verifyToken.js";
import {
  postRecentlyViewed,
  getRecentlyViewedLoggedIn,
  mergeRecentlyViewed,
  postRecentlyViewedLoggedOut,
} from "../controllers/recentlyViewedController.js";

const router = express.Router();

router.post("/", verifyToken, postRecentlyViewed);
router.post("/merge", verifyToken, mergeRecentlyViewed); // merge from local storage to account
router.get("/logged-in", verifyToken, getRecentlyViewedLoggedIn);
router.post("/logged-out", postRecentlyViewedLoggedOut); // fetch recently viewed products when user's logged out
export default router;
