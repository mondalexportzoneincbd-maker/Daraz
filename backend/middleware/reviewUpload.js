import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, "../uploads/reviews");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const cleanName = file.originalname.replace(/\s+/g, "-");
        cb(null, `${uniqueSuffix}-${cleanName}`);
    },
});

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/webp",
    "video/mp4",
    "video/webm",
    "video/quicktime",
];

const upload = multer({
    storage,
    fileFilter: (_req, file, cb) => {
        if (allowedTypes.includes(file.mimetype)) return cb(null, true);
        cb(new Error("Only image and video files are allowed for reviews"), false);
    },
    limits: {
        fileSize: 25 * 1024 * 1024,
        files: 4,
    },
});

export default upload;