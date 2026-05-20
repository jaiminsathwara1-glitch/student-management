require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL connection pool (Supabase)
const pool = new Pool({
  connectionString: process.env.DB_CONNECTION_STRING,
  ssl: { rejectUnauthorized: false }
});

// Test DB connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
  } else {
    console.log('✅ Connected to Supabase (PostgreSQL)');
    release();
  }
});

// Create students table if it doesn't exist
const initDB = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      phone VARCHAR(20),
      course VARCHAR(100) NOT NULL,
      grade VARCHAR(10),
      enrollment_date DATE DEFAULT CURRENT_DATE,
      status VARCHAR(20) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(createTableQuery);
    console.log('✅ Students table ready');
  } catch (err) {
    console.error('❌ Error creating table:', err.message);
  }
};

initDB();

// ─────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────

// GET all students (with optional search)
app.get('/api/students', async (req, res) => {
  try {
    const { search, status, course } = req.query;
    let query = 'SELECT * FROM students';
    const conditions = [];
    const values = [];
    let idx = 1;

    if (search) {
      conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx} OR course ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }
    if (status) {
      conditions.push(`status = $${idx}`);
      values.push(status);
      idx++;
    }
    if (course) {
      conditions.push(`course ILIKE $${idx}`);
      values.push(`%${course}%`);
      idx++;
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, values);
    res.json({ success: true, data: result.rows, count: result.rowCount });
  } catch (err) {
    console.error('GET /api/students error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single student by ID
app.get('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM students WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('GET /api/students/:id error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST create a new student
app.post('/api/students', async (req, res) => {
  try {
    const { name, email, phone, course, grade, enrollment_date, status } = req.body;

    if (!name || !email || !course) {
      return res.status(400).json({ success: false, error: 'Name, email, and course are required' });
    }

    const result = await pool.query(
      `INSERT INTO students (name, email, phone, course, grade, enrollment_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, email, phone || null, course, grade || null, enrollment_date || new Date(), status || 'Active']
    );

    res.status(201).json({ success: true, data: result.rows[0], message: 'Student created successfully' });
  } catch (err) {
    console.error('POST /api/students error:', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, error: 'A student with this email already exists' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT update a student
app.put('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, course, grade, enrollment_date, status } = req.body;

    if (!name || !email || !course) {
      return res.status(400).json({ success: false, error: 'Name, email, and course are required' });
    }

    const result = await pool.query(
      `UPDATE students
       SET name=$1, email=$2, phone=$3, course=$4, grade=$5, enrollment_date=$6, status=$7, updated_at=NOW()
       WHERE id=$8 RETURNING *`,
      [name, email, phone || null, course, grade || null, enrollment_date, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'Student updated successfully' });
  } catch (err) {
    console.error('PUT /api/students/:id error:', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, error: 'A student with this email already exists' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE a student
app.delete('/api/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }

    res.json({ success: true, message: 'Student deleted successfully', data: result.rows[0] });
  } catch (err) {
    console.error('DELETE /api/students/:id error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET stats summary
app.get('/api/stats', async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM students');
    const active = await pool.query("SELECT COUNT(*) FROM students WHERE status = 'Active'");
    const inactive = await pool.query("SELECT COUNT(*) FROM students WHERE status = 'Inactive'");
    const courses = await pool.query('SELECT course, COUNT(*) as count FROM students GROUP BY course ORDER BY count DESC');

    res.json({
      success: true,
      data: {
        total: parseInt(total.rows[0].count),
        active: parseInt(active.rows[0].count),
        inactive: parseInt(inactive.rows[0].count),
        courseBreakdown: courses.rows
      }
    });
  } catch (err) {
    console.error('GET /api/stats error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
