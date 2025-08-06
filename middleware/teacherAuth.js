// middleware/teacherAuth.js
const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Check if the user's role is 'teacher'
    if (req.user && req.user.role === 'teacher') {
        next();
    } else {
        res.status(403).json({ msg: 'Authorization denied: not a teacher' });
    }
};