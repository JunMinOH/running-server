// 환경변수 로드
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const mongoose = require('mongoose');

const app = express();

// CORS, JSON 설정
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '5mb' }));

// ---------------------- MySQL (MariaDB) 연결 ----------------------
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

// ---------------------- MongoDB(mongoose) 연결 ----------------------
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/running_app';

mongoose
  .connect(MONGO_URL)
  .then(() => console.log('🔥 MongoDB 연결 성공:', MONGO_URL))
  .catch((err) => console.error('❌ MongoDB 연결 실패:', err));

// 로그 스키마 & 모델
const logSchema = new mongoose.Schema({
  action: { type: String, required: true },     // 예: 'save_course'
  courseId: Number,                             // MySQL에 저장된 코스 id
  title: String,                                // 코스 제목
  type: String,                                 // running / cycling
  distanceKm: Number,                           // 거리(km)
  createdAt: { type: Date, default: Date.now }, // 로그 기록 시간
});

const Log = mongoose.model('Log', logSchema);

// ---------------------- REST API ----------------------

// 코스 저장
// 코스 저장
app.post('/api/courses', async (req, res) => {
  try {
    const { title, type, distanceKm, gpx } = req.body;

    // 지금은 로그인 기능이 없으므로, 기본 사용자 1번으로 고정
    const USER_ID = 1;

    // user_id까지 포함해서 저장
    const result = await query(
      'INSERT INTO courses (user_id, title, type, distance_km, gpx_xml) VALUES (?, ?, ?, ?, ?)',
      [USER_ID, title, type, distanceKm, gpx]
    );

    const insertedId = result.insertId;

    // 🔎 MongoDB 로그도 같이 기록 (앞에서 만들어둔 Log 모델 사용)
    try {
      await Log.create({
        action: 'save_course',
        courseId: insertedId,
        title,
        type,
        distanceKm,
      });
    } catch (mongoErr) {
      console.error('MongoDB 로그 기록 중 오류:', mongoErr);
    }

    res.json({ ok: true, id: insertedId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false });
  }
});

// 코스 목록 조회
app.get('/api/courses', async (req, res) => {
  try {
    const rows = await query(
      'SELECT id, title, type, distance_km, created_at FROM courses ORDER BY created_at DESC'
    );
    res.json({ ok: true, courses: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false });
  }
});

// 특정 코스 상세 조회 (GPX 포함)
app.get('/api/courses/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const rows = await query('SELECT * FROM courses WHERE id = ?', [id]);

    if (!rows[0]) {
      return res.status(404).json({ ok: false, message: '코스를 찾을 수 없습니다.' });
    }

    res.json({ ok: true, course: rows[0] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false });
  }
});

// (선택) Mongo 로그 확인용 엔드포인트 – 발표/테스트용
app.get('/api/logs', async (req, res) => {
  try {
    const logs = await Log.find().sort({ createdAt: -1 }).limit(50);
    res.json({ ok: true, logs });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false });
  }
});

// ---------------------- 서버 시작 ----------------------
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
