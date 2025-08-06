// routes/lessons.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const teacherAuth = require('../middleware/teacherAuth');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const { check, validationResult } = require('express-validator');

// @route   POST /api/courses/:courseId/lessons
// @desc    Add a lesson to a specific course
// @access  Private (Teachers only)
router.post('/:courseId', [auth, teacherAuth], async (req, res) => {
    try {
        const { title, content } = req.body;
        console.log('Course ID from URL:', req.params.courseId);
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({ msg: 'Course not found' });
        }

        // Check if the user is the course owner
        if (course.teacher.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        const newLesson = new Lesson({
            title,
            content,
            course: req.params.courseId
        });

        const lesson = await newLesson.save();

        // Add the lesson to the course's lessons array
        course.lessons.unshift(lesson.id);
        await course.save();

        res.json(lesson);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// routes/lessons.js
// ... your existing code including the POST route

// @route   GET /api/lessons/:courseId
// @desc    Get all lessons for a specific course
// @access  Public
router.get('/:courseId', async (req, res) => {
    try {
        const lessons = await Lesson.find({ course: req.params.courseId }).sort({ date: 1 });

        if (!lessons) {
            return res.status(404).json({ msg: 'No lessons found for this course' });
        }

        res.json(lessons);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/lessons/:id
// @desc    Update a lesson
// @access  Private (Teacher only)
router.put('/:id', [auth, teacherAuth, [
    check('title', 'Title is required').not().isEmpty(),
    check('content', 'Content is required').not().isEmpty()
]], async (req, res) => {
    try {
        const { title, content } = req.body;

        // Find the lesson by ID
        let lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({ msg: 'Lesson not found' });
        }

        // Find the course the lesson belongs to
        const course = await Course.findById(lesson.course);

        if (course.teacher.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized to update this lesson' });
        }

        // Update the lesson fields
        lesson.title = title;
        lesson.content = content;
        await lesson.save();

        res.json(lesson);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/lessons/:id
// @desc    Delete a lesson
// @access  Private (Teacher only)
router.delete('/:id', [auth, teacherAuth], async (req, res) => {
    try {
        // Find the lesson by ID
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({ msg: 'Lesson not found' });
        }

        // Find the course the lesson belongs to
        const course = await Course.findById(lesson.course);

        // Check if the user is the teacher who owns the course
        if (course.teacher.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized to delete this lesson' });
        }

        // Remove the lesson from the database
        await Lesson.deleteOne({ _id: req.params.id });

        // Also remove the lesson's ID from the course's lessons array
        course.lessons = course.lessons.filter(
            (lessonId) => lessonId.toString() !== req.params.id
        );
        await course.save();

        res.json({ msg: 'Lesson removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;