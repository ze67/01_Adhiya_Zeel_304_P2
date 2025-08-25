const express = require('express');
const multer = require('multer');
const path = require('path');
const registerController = require('../controllers/registerController');

const router = express.Router();

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../public/uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage });

router.get('/', registerController.getForm);

router.post(
    '/register',
    upload.fields([
        { name: 'profilePic', maxCount: 1 },
        { name: 'otherPics', maxCount: 5 }
    ]),
    registerController.postForm
);

module.exports = router;