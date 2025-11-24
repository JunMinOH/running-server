require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '5mb' }));

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

async function query(sql, params) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

app.post('/api/courses', async (req, res) => {
  try {
    const { title, type, distanceKm, gpx } = req.body;

    const result = await query(
      'INSERT INTO courses (title, type, distance_km, gpx_xml) VALUES (?, ?, ?, ?)',
      [title, type, distanceKm, gpx]
    );

    res.json({ ok: true, id: result.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false });
  }
});

app.get('/api/courses', async (req, res) => {
  const rows = await query(
    'SELECT id, title, type, distance_km, created_at FROM courses ORDER BY created_at DESC'
  );
  res.json({ ok: true, courses: rows });
});

app.get('/api/courses/:id', async (req, res) => {
  const id = req.params.id;
  const rows = await query(
    'SELECT * FROM courses WHERE id = ?',
    [id]
  );
  res.json({ ok: true, course: rows[0] });
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
