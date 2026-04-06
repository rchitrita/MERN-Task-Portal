const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const employeeRoutes = require('./routes/employee');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use(express.json());

const User = require('./models/User');
const bcrypt = require('bcrypt');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskapp')
  .then(async () => {
    console.log('MongoDB connected');
    const adminExists = await User.findOne({ email: 'admin@admin.com' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Super Admin',
        email: 'admin@admin.com',
        password: hashedPassword,
        role: 'Admin',
        isApproved: true
      });
      console.log('Default admin seeded: admin@admin.com / admin123');
    }
  })
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/employee', employeeRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
