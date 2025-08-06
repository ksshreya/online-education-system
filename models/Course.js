const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    },
    lessons: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lesson'
    }],
    students: [{ // <-- ADD THIS LINE
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    }],
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = Course = mongoose.model('course', CourseSchema);