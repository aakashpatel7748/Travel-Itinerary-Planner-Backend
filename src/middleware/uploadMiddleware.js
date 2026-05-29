import multer from 'multer';
import ErrorHandler from '../utils/ErrorHandler.js';

// Memory storage to process buffers instantly via Gemini AI
const storage = multer.memoryStorage();

// File filter restricting uploads to images and PDFs
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        'image/png',
        'image/jpeg',
        'image/jpg',
        'application/pdf'
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new ErrorHandler('Only PDFs and images (.png, .jpg, .jpeg) are allowed!', 400), false);
    }
};

// Multer export
export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB Max size
    }
});
