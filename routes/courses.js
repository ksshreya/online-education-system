// routes/courses.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Course = require('../models/Course');
const teacherAuth = require('../middleware/teacherAuth');
const User = require('../models/User');

// @route   POST /api/courses
// @desc    Create a new course
// @access  Private (Teachers only)
router.post('/', [auth, teacherAuth], async (req, res) => {
    try {
        const newCourse = new Course({
            ...req.body,
            teacher: req.user.id
        });

        const course = await newCourse.save();
        res.json(course);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/courses
// @desc    Get all courses
// @access  Public
router.get('/', async (req, res) => {
    try {
        const courses = await Course.find().populate('teacher', 'name email');
        res.json(courses);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/courses/my-courses
// @desc    Get all courses a student is enrolled in
// @access  Private
router.get('/my-courses', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('courses', 'title description');

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        res.json(user.courses);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:id', async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate('teacher', 'name email');

        if (!course) {
            return res.status(404).json({ msg: 'Course not found' });
        }

        res.json(course);
    } catch (err) {
        console.error(err.message);
        // This handles an invalid ID format
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Course not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/courses/:id
// @desc    Update a course
// @access  Private
router.put('/:id', [auth, teacherAuth], async (req, res) => {
    try {
        const { title, description } = req.body;
        const updatedFields = {};
        if (title) updatedFields.title = title;
        if (description) updatedFields.description = description;

        let course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ msg: 'Course not found' });
        }

        // Check if the user is the course owner
        if (course.teacher.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        course = await Course.findByIdAndUpdate(
            req.params.id,
            { $set: updatedFields },
            { new: true }
        );

        res.json(course);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Course not found' });
        }
        res.status(500).send('Server Error');
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ msg: 'Course not found' });
        }

        // Check if the user is the course owner
        if (course.teacher.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await course.deleteOne();

        res.json({ msg: 'Course removed successfully' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Course not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/courses/enroll/:courseId
// @desc    Enroll a student in a course
// @access  Private (Authenticated users)
router.post('/enroll/:courseId', auth, async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId);
        const user = await User.findById(req.user.id);

        if (!course) {
            return res.status(404).json({ msg: 'Course not found' });
        }

        // This is the check that was missing
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        if (user.courses.includes(req.params.courseId)) {
            return res.status(400).json({ msg: 'Already enrolled in this course' });
        }

        // Add the course to the user's courses
        user.courses.push(course.id);
        await user.save();

        // Add the user to the course's students
        course.students.push(user.id);
        await course.save();

        res.json({ msg: 'Enrolled in course successfully' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;