import multer from "multer";
import path from "path";
import multerS3 from "multer-s3";
import { s3Client, BUCKET_NAME } from "../config/s3";

const _parseUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // memory storage for parse data
});

const submitUpload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: BUCKET_NAME,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const email = (req as any).body.email || "applicant";
      const cleanEmail = email.replace(/[^a-zA-Z0-9]/g, "_");
      const fullPath = `resumes/${cleanEmail}-${uniqueSuffix}${path.extname(
        file.originalname
      )}`;
      cb(null, fullPath);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export { _parseUpload, submitUpload };
