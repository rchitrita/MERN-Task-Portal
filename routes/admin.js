const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.use(authMiddleware, adminMiddleware);

// View employee registrations
router.get('/employees', async (req, res) => {
  try {
    const employees = await User.find({ role: 'Employee' }).select('-password');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve employee
router.put('/employees/:id/approve', async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee || employee.role !== 'Employee') {
      return res.status(404).json({ error: 'Employee not found' });
    }
    employee.isApproved = true;
    await employee.save();
    res.json({ message: 'Employee approved successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Assign task
router.post('/tasks', async (req, res) => {
  try {
    const { title, description, assignedTo } = req.body;
    const task = new Task({ title, description, assignedTo });
    await task.save();
    res.status(201).json({ message: 'Task assigned successfully', task });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// View all tasks
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().populate('assignedTo', 'name email');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
