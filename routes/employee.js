const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// View assigned tasks
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update task status
router.put('/tasks/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const task = await Task.findOne({ _id: req.params.id, assignedTo: req.user.id });
    if (!task) return res.status(404).json({ error: 'Task not found or not assigned to you' });

    task.status = status;
    await task.save();
    res.json({ message: 'Task status updated', task });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
