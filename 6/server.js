const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'atlas_demo_secret_change_me';

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'atlas_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

const defaultDishes = [
  { title: 'Lietuva', description: 'Cepelīni – īsts Lietuvas kulinārijas lepnums.', image: 'https://wp.expatexplore.com/wp-content/uploads/2024/01/Ceppelinai.jpg', price: 8.50, country: 'Lietuva' },
  { title: 'Latvija', description: 'Latvijas aukstā zupa – atsvaidzinošs vasaras ēdiens.', image: 'https://www.willflyforfood.net/wp-content/uploads/2021/07/lithuanian-food-saltibarsciai.jpg.webp', price: 6.00, country: 'Latvija' },
  { title: 'Igaunija', description: 'Mulgipuder – īsts igauņu klasikas ēdiens.', image: 'https://www.toptravelsights.com/wp-content/uploads/2020/08/Estonian-Mulgipuder-with-Barley-Sausages-1024x576.jpg', price: 7.20, country: 'Igaunija' },
  ...Array.from({ length: 12 }, (_, i) => ({
    title: `Ēdiens ${i + 4}`,
    description: `Šeit būs īss apraksts par ēdienu ${i + 4}.`,
    image: `https://placehold.co/600x400?text=Ediens+${i + 4}`,
    price: 5 + i,
    country: 'Eiropa'
  }))
];

async function initDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(50) UNIQUE NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (role_id) REFERENCES roles(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS dishes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(120) NOT NULL,
        country VARCHAR(100),
        description TEXT NOT NULL,
        image VARCHAR(500) NOT NULL,
        price DECIMAL(7,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(30) NOT NULL,
        booking_date DATE NOT NULL,
        booking_time TIME NOT NULL,
        guests INT NOT NULL,
        hall VARCHAR(100) NOT NULL,
        comment TEXT,
        status VARCHAR(50) DEFAULT 'Jauna',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query('INSERT IGNORE INTO roles (id, name) VALUES (1, ?), (2, ?)', ['admin', 'user']);

    const [admins] = await conn.query('SELECT id FROM users WHERE email = ?', ['admin@atlas.lv']);
    if (admins.length === 0) {
      const hash = await bcrypt.hash('admin123', 10);
      await conn.query(
        'INSERT INTO users (name, email, password_hash, role_id) VALUES (?, ?, ?, 1)',
        ['Administrators', 'admin@atlas.lv', hash]
      );
    }

    const [countRows] = await conn.query('SELECT COUNT(*) AS total FROM dishes');
    if (countRows[0].total === 0) {
      for (const dish of defaultDishes) {
        await conn.query(
          'INSERT INTO dishes (title, country, description, image, price) VALUES (?, ?, ?, ?, ?)',
          [dish.title, dish.country, dish.description, dish.image, dish.price]
        );
      }
    }
  } finally {
    conn.release();
  }
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

function createToken(user) {
  return jwt.sign(publicUser(user), JWT_SECRET, { expiresIn: '7d' });
}

async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Nav pieslēgšanās tokena.' });
    const decoded = jwt.verify(token, JWT_SECRET);
    const [rows] = await pool.query(
      `SELECT users.id, users.name, users.email, roles.name AS role
       FROM users JOIN roles ON users.role_id = roles.id
       WHERE users.id = ?`,
      [decoded.id]
    );
    if (rows.length === 0) return res.status(401).json({ message: 'Lietotājs nav atrasts.' });
    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Nederīga sesija.' });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Nepieciešamas administratora tiesības.' });
  next();
}

app.post('/api/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (name.length < 2) return res.status(400).json({ message: 'Vārdam jābūt vismaz 2 simbolus garam.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Ievadi derīgu e-pastu.' });
    if (password.length < 6) return res.status(400).json({ message: 'Parolei jābūt vismaz 6 simbolus garai.' });

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ message: 'Šāds e-pasts jau ir reģistrēts.' });

    const hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (name, email, password_hash, role_id) VALUES (?, ?, ?, 2)', [name, email, hash]);
    res.status(201).json({ message: 'Konts veiksmīgi izveidots!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Servera kļūda reģistrācijas laikā.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const [rows] = await pool.query(
      `SELECT users.id, users.name, users.email, users.password_hash, roles.name AS role
       FROM users JOIN roles ON users.role_id = roles.id
       WHERE users.email = ?`,
      [email]
    );
    if (rows.length === 0) return res.status(401).json({ message: 'Nepareizs e-pasts vai parole.' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Nepareizs e-pasts vai parole.' });
    res.json({ message: 'Pieslēgšanās veiksmīga!', user: publicUser(user), token: createToken(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Servera kļūda pieslēgšanās laikā.' });
  }
});

app.get('/api/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

app.get('/api/dishes', async (req, res) => {
  const search = String(req.query.search || '').trim();
  let sql = 'SELECT id, title, country, description, image, price FROM dishes';
  const params = [];
  if (search) {
    sql += ' WHERE title LIKE ? OR description LIKE ? OR country LIKE ?';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  sql += ' ORDER BY id ASC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

app.post('/api/dishes', auth, adminOnly, async (req, res) => {
  const title = String(req.body.title || '').trim();
  const country = String(req.body.country || '').trim();
  const description = String(req.body.description || '').trim();
  const image = String(req.body.image || '').trim();
  const price = Number(req.body.price || 0);

  if (title.length < 2) return res.status(400).json({ message: 'Nosaukums ir pārāk īss.' });
  if (description.length < 10) return res.status(400).json({ message: 'Aprakstam jābūt vismaz 10 simbolus garam.' });
  if (!image.startsWith('http')) return res.status(400).json({ message: 'Ievadi pilnu attēla URL.' });

  const [result] = await pool.query(
    'INSERT INTO dishes (title, country, description, image, price) VALUES (?, ?, ?, ?, ?)',
    [title, country || null, description, image, price]
  );
  res.status(201).json({ message: 'Ēdiens pievienots!', id: result.insertId });
});

app.delete('/api/dishes/:id', auth, adminOnly, async (req, res) => {
  await pool.query('DELETE FROM dishes WHERE id = ?', [req.params.id]);
  res.json({ message: 'Ēdiens dzēsts.' });
});

app.get('/api/bookings', auth, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT bookings.id, bookings.name, bookings.phone, bookings.booking_date AS date,
            TIME_FORMAT(bookings.booking_time, '%H:%i') AS time, bookings.guests,
            bookings.hall, bookings.comment, bookings.status, users.email AS userEmail
     FROM bookings LEFT JOIN users ON bookings.user_id = users.id
     ORDER BY bookings.id DESC`
  );
  res.json(rows);
});

app.get('/api/bookings/recent', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT name, booking_date AS date, TIME_FORMAT(booking_time, '%H:%i') AS time,
            guests, hall, comment, status
     FROM bookings ORDER BY id DESC LIMIT 3`
  );
  res.json(rows);
});

app.post('/api/bookings', async (req, res) => {
  const header = req.headers.authorization || '';
  let userId = null;
  if (header.startsWith('Bearer ')) {
    try { userId = jwt.verify(header.slice(7), JWT_SECRET).id; } catch (_) { userId = null; }
  }

  const name = String(req.body.name || '').trim();
  const phone = String(req.body.phone || '').trim();
  const date = String(req.body.date || '').trim();
  const time = String(req.body.time || '').trim();
  const guests = Number(req.body.guests || 0);
  const hall = String(req.body.hall || '').trim();
  const comment = String(req.body.comment || '').trim();

  if (name.length < 2) return res.status(400).json({ message: 'Ievadi vārdu.' });
  if (!/^\+?[0-9\s]{8,15}$/.test(phone)) return res.status(400).json({ message: 'Telefona numurs nav pareizā formātā.' });
  if (!date || !time) return res.status(400).json({ message: 'Izvēlies datumu un laiku.' });
  if (!guests || guests < 1 || guests > 20) return res.status(400).json({ message: 'Viesu skaitam jābūt no 1 līdz 20.' });
  if (!hall) return res.status(400).json({ message: 'Izvēlies zāli.' });

  await pool.query(
    `INSERT INTO bookings (user_id, name, phone, booking_date, booking_time, guests, hall, comment, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Jauna')`,
    [userId, name, phone, date, time, guests, hall, comment]
  );
  res.status(201).json({ message: 'Rezervācija saglabāta datu bāzē!' });
});

app.patch('/api/bookings/:id/status', auth, adminOnly, async (req, res) => {
  const allowed = ['Jauna', 'Apstiprināta', 'Atcelta'];
  const status = String(req.body.status || '');
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Nederīgs statuss.' });
  await pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ message: 'Statuss atjaunināts.' });
});

app.delete('/api/bookings/:id', auth, adminOnly, async (req, res) => {
  await pool.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
  res.json({ message: 'Rezervācija dzēsta.' });
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

initDatabase()
  .then(() => app.listen(PORT, () => console.log(`Atlas serveris darbojas: http://localhost:${PORT}`)))
  .catch(err => {
    console.error('Neizdevās pieslēgties datu bāzei:', err.message);
    process.exit(1);
  });
