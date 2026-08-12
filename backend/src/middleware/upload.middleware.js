import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";
import path from "path";
import os from "os";
import crypto from "crypto";
import fs from "fs";

const hasCloudinaryConfig =
  process.env.CLOUD_NAME && process.env.CLOUD_API_KEY && process.env.CLOUD_API_SECRET;

let storage;

if (hasCloudinaryConfig) {
  storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: "resumes",
      resource_type: "auto",
    },
  });
} else {
  // Local disk storage fallback so uploads work without Cloudinary credentials.
  const uploadDir = path.join(os.tmpdir(), "career-pilot-uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const uniqueSuffix = crypto.randomBytes(16).toString("hex");
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `resume-${uniqueSuffix}${ext}`);
    },
  });
}

const upload = multer({ storage });

export default upload;