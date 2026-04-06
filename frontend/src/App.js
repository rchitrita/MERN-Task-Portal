import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './index.css';

// API Configuration
const api = axios.create({ baseURL: 'http://localhost:5000/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- UI COMPONENTS ---

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const name = localStorage.getItem('name');

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <h2>Task Management</h2>
      <div className="nav-links">
        {token ? (
          <>
            <span className="nav-user">Welcome, {name} ({role})</span>
            {role === 'Admin' && <Link to="/admin" className="btn-link">Dashboard</Link>}
            {role === 'Employee' && <Link to="/employee" className="btn-link">My Tasks</Link>}
            <button onClick={logout} className="btn btn-sm btn-outline">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

// --- AUTH PAGES ---

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('name', data.name);
      navigate(data.role === 'Admin' ? '/admin' : '/employee');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="container center-container">
      <div className="card w-400">
        <h2 style={{ textAlign: 'center' }}>Login to Portal</h2>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary full-width">Sign In</button>
        </form>
        <p className="mt-1 center text-muted">Don't have an account? <Link to="/register">Register here</Link></p>
      </div>
    </div>
  );
}

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role: 'Employee' });
      setMsg(data.message);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="container center-container">
      <div className="card w-400">
        <h2 style={{ textAlign: 'center' }}>Employee Registration</h2>
        {msg && <div className="alert success">{msg}</div>}
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary full-width">Create Account</button>
        </form>
        <p className="mt-1 center text-muted">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

// --- DASHBOARDS ---

function AdminDashboard() {
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '' });
  const [taskMsg, setTaskMsg] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [empRes, taskRes] = await Promise.all([api.get('/admin/employees'), api.get('/admin/tasks')]);
      setEmployees(empRes.data);
      setTasks(taskRes.data);
    } catch (err) { console.error('Error fetching data'); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleApprove = async (id) => {
    await api.put(`/admin/employees/${id}/approve`);
    fetchData();
  };

  const handleAssignTask = async (e) => {
    e.preventDefault();
    await api.post('/admin/tasks', newTask);
    setNewTask({ title: '', description: '', assignedTo: '' });
    setTaskMsg('Task assigned successfully!');
    fetchData();
    setTimeout(() => setTaskMsg(''), 3000);
  };

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>
      <div className="grid">
        <div className="card">
          <h3>👥 Employee Registrations</h3>
          <ul className="list">
            {employees.length === 0 && <p className="text-muted">No employees registered.</p>}
            {employees.map(emp => (
              <li key={emp._id} className="list-item">
                <div>
                  <strong>{emp.name}</strong><br />
                  <small className="text-muted">{emp.email}</small>
                </div>
                {emp.isApproved ? (
                  <span className="badge success">Approved</span>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span className="badge danger">Pending</span>
                    <button onClick={() => handleApprove(emp._id)} className="btn btn-sm btn-success">✅ Approve</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3>➕ Assign New Task</h3>
          {taskMsg && <div className="alert success">{taskMsg}</div>}
          <form onSubmit={handleAssignTask}>
            <div className="form-group">
              <label>Task Title</label>
              <input type="text" value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <input type="text" value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Assign To</label>
              <select value={newTask.assignedTo} onChange={e => setNewTask({ ...newTask, assignedTo: e.target.value })} required>
                <option value="">Select Employee</option>
                {employees.filter(e => e.isApproved).length === 0 && <option disabled>No approved employees</option>}
                {employees.filter(e => e.isApproved).map(emp => (
                  <option key={emp._id} value={emp._id}>{emp.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary full-width" disabled={employees.filter(e => e.isApproved).length === 0}>
              🚀 Send Task
            </button>
          </form>
        </div>

        <div className="card full-grid">
          <h3>📋 Task Status Overview</h3>
          <table className="table">
            <thead>
              <tr><th>Task Title</th><th>Assigned To</th><th>Current Status</th></tr>
            </thead>
            <tbody>
              {tasks.length === 0 && <tr><td colSpan="3" style={{ textAlign: 'center' }}>No tasks created yet.</td></tr>}
              {tasks.map(task => (
                <tr key={task._id}>
                  <td>{task.title}</td>
                  <td>{task.assignedTo?.name || 'Unassigned'}</td>
                  <td><span className={`badge ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);

  const fetchTasks = useCallback(async () => {
    const { data } = await api.get('/employee/tasks');
    setTasks(data);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const updateStatus = async (id, status) => {
    await api.put(`/employee/tasks/${id}/status`, { status });
    fetchTasks();
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0 }}> My Assignments</h1>
        <span className="badge" style={{ background: '#e2e8f0', color: '#475569' }}>
          {tasks.length} Active Task{tasks.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="grid">
        {tasks.length === 0 ? (
          <div className="card full-grid">
            <h3 style={{ textAlign: 'center', marginBottom: 0 }}>No tasks assigned yet. Enjoy your day! 🎉</h3>
          </div>
        ) : (
          tasks.map(task => (
            <div key={task._id} className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: task.status === 'Completed' ? '4px solid #10b981' : task.status === 'In Progress' ? '4px solid #4f46e5' : '4px solid #f59e0b' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Task ID: #{task._id.slice(-6)}</small>
                  <h3 style={{ margin: '0.4rem 0 0 0', borderBottom: 'none', color: 'var(--text-main)', fontSize: '1.25rem' }}>{task.title}</h3>
                </div>
                <span className={`badge ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span>
              </div>

              <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
                <p className="task-desc" style={{ margin: 0, fontSize: '0.9rem', lineHeight: '1.5' }}>
                  {task.description || <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>No description provided.</span>}
                </p>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--card-border)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>
                  ⚡ Action Required
                </label>
                <select value={task.status} onChange={(e) => updateStatus(task._id, e.target.value)} className="status-select">
                  <option value="Pending">⏳ Pending</option>
                  <option value="In Progress">🚀 In Progress</option>
                  <option value="Completed">✅ Completed</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// --- ROUTING ---

const PrivateRoute = ({ children, role }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  if (!token) return <Navigate to="/login" />;
  if (role && userRole !== role) return <Navigate to="/login" />;
  return children;
};

export default function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<PrivateRoute role="Admin"><AdminDashboard /></PrivateRoute>} />
          <Route path="/employee" element={<PrivateRoute role="Employee"><EmployeeDashboard /></PrivateRoute>} />
        </Routes>
      </div>
    </Router>
  );
}
