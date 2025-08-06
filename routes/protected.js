// routes/protected.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// @route   GET /api/protected
// @desc    A protected test route
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        res.json({ msg: `Welcome, user ${req.user.id}! You have access to protected data.` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;