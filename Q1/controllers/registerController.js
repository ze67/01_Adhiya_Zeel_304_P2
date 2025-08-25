const path = require('path');
const { body, validationResult } = require('express-validator');
const fs = require('fs');

// GET: Show Registration Form
exports.getForm = (req, res) => {
    res.render('index', { errors: [], old: {} }); // <-- USE 'index', NOT 'form'
};

// POST: Handle Registration
exports.postForm = [
    // Validation rules
    body('username').notEmpty().withMessage('Username is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => {
        if (value !== req.body.password) throw new Error('Passwords do not match');
        return true;
    }),
    body('email').isEmail().withMessage('Enter a valid email'),
    body('gender').notEmpty().withMessage('Select gender'),
    body('hobbies').notEmpty().withMessage('Select at least one hobby'),

    // Main function after validation
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('index', { errors: errors.array(), old: req.body });
        }

        // If no errors, process the data
        const userData = {
            username: req.body.username,
            email: req.body.email,
            gender: req.body.gender,
            hobbies: Array.isArray(req.body.hobbies) ? req.body.hobbies.join(', ') : req.body.hobbies,
            profilePic: req.files?.profilePic?.[0]?.filename || '',
            otherPics: req.files?.otherPics?.map(f => f.filename) || []
        };

        // Save user data to a JSON file
        const dataPath = path.join(__dirname, '../public/uploads', `${userData.username}-data.json`);
        fs.writeFileSync(dataPath, JSON.stringify(userData, null, 2));

        res.render('result', { user: userData });
    }
];