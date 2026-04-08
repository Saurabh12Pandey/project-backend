import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

const uploadPath = process.env.UPLOAD_PATH || './uploads';

// Ensure upload directories exist
const ensureUploadDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const productUploadPath = path.join(uploadPath, 'products');
const blogUploadPath = path.join(uploadPath, 'blogs');
const pageUploadPath = path.join(uploadPath, 'pages');
const settingsUploadPath = path.join(uploadPath, 'settings');
const mediaUploadPath = path.join(uploadPath, 'media');
const docsUploadPath = path.join(uploadPath, 'docs');
const eventUploadPath = path.join(uploadPath, 'events');

ensureUploadDir(productUploadPath);
ensureUploadDir(blogUploadPath);
ensureUploadDir(pageUploadPath);
ensureUploadDir(settingsUploadPath);
ensureUploadDir(mediaUploadPath);
ensureUploadDir(docsUploadPath);
ensureUploadDir(eventUploadPath);

// Configure storage for products
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, productUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// Configure storage for blogs
const blogStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, blogUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// Configure storage for pages
const pageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, pageUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// Configure storage for settings
const settingsStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, settingsUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// Configure storage for general media
const mediaStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, mediaUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// Configure storage for documents (brochure)
const docsStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, docsUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = `${uuidv4()}_doc${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// Configure storage for events
const eventStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, eventUploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueFilename);
  },
});

// File filter for image uploads
const imageFileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WebP, SVG and GIF are allowed.'));
  }
};

const documentFileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf', 
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF and DOC/DOCX allow allowed.'));
  }
};

const productMediaFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
    'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only Images and Videos are allowed for product media.'));
  }
};

// Multer instances
export const uploadProduct = multer({
  storage: productStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for images
});

export const uploadProductMedia = multer({
  storage: productStorage,
  fileFilter: productMediaFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB for images + videos
});

export const uploadBlog = multer({
  storage: blogStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadPage = multer({
  storage: pageStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadSettings = multer({
  storage: settingsStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const mixedFileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
    'application/pdf', 
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only Images, Videos, PDFs, and DOC/DOCX are allowed.'));
  }
};

export const uploadMedia = multer({
  storage: mediaStorage,
  fileFilter: mixedFileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit for mixed page media
});

export const uploadBrochure = multer({
  storage: docsStorage,
  fileFilter: documentFileFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit for PDFs
});

export const uploadEvent = multer({
  storage: eventStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per event image
});

// Error handling middleware for multer
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds 5MB limit',
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files',
      });
    }
  } else if (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
  next();
};
