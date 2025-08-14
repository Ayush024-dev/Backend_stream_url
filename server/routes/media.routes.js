import express from "express";
import { uploadMedia, getStreamingUrl } from "../controllers/media.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

const router = express.Router();

// POST /media 
router.post("/", verifyJWT, upload.single("file_url"), uploadMedia);

// GET /media/:id/stream-url 
router.get("/:id/stream-url", getStreamingUrl);

export default router;
