const multer = require('multer');
const path = require('path');

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.mimetype === "image/png" || file.mimetype === "image/jpeg") {
      cb(null, "uploads"); // images go here
    } else if (file.mimetype === "application/pdf") {
      cb(null, "rules"); // pdfs go here
    } else {
      cb(new Error("Invalid file type"), false);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    // ✅ make filenames unique (timestamp + random number + original name)
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1E9) + "-" + file.originalname);
  },
});

// File filter for only allowed formats
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpeg" ||
    file.mimetype === "application/pdf"
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only .png, .jpg, .jpeg, and .pdf are allowed!"), false);
  }
};

// Multer instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { files: 6 }, // ✅ allow max 5 photos + 1 rules PDF
});

module.exports = upload;
