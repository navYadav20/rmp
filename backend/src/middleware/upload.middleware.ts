import multer from 'multer';
import path from 'path';

const _parseUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // memory storage for parse data
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // create a unique filename: applicantEmail-timestamp-originalName
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const email = req.body.email || 'applicant';
    cb(null, `${email}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const submitUpload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

export {_parseUpload, submitUpload };