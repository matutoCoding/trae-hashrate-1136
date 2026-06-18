import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '..', 'studio.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS studios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      area INTEGER NOT NULL DEFAULT 0,
      facilities TEXT NOT NULL DEFAULT '[]',
      base_price REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pricing_tiers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      min_hours INTEGER NOT NULL,
      max_hours INTEGER,
      price_per_hour REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS scene_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      studio_id INTEGER,
      thumbnail TEXT,
      style TEXT,
      extra_fee REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (studio_id) REFERENCES studios(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studio_id INTEGER NOT NULL,
      photographer_name TEXT NOT NULL,
      photographer_phone TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      total_hours REAL NOT NULL,
      scene_plan_id INTEGER,
      merged_from TEXT NOT NULL DEFAULT '[]',
      is_merged INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'booked',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (studio_id) REFERENCES studios(id),
      FOREIGN KEY (scene_plan_id) REFERENCES scene_plans(id)
    );

    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      booking_number TEXT NOT NULL,
      studio_name TEXT NOT NULL,
      photographer_name TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      total_hours REAL NOT NULL,
      tier_breakdown TEXT NOT NULL,
      scene_plan_fee REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL,
      near_next_tier INTEGER NOT NULL DEFAULT 0,
      next_tier_info TEXT,
      status TEXT NOT NULL DEFAULT 'unpaid',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    );
  `);

  seedData();
}

function seedData() {
  const studioCount = (db.prepare('SELECT COUNT(*) as count FROM studios').get() as { count: number }).count;
  if (studioCount > 0) return;

  const insertStudio = db.prepare(`
    INSERT INTO studios (name, description, area, facilities, base_price, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const studios = [
    {
      name: 'A 棚 - 专业商业棚',
      description: '8米层高无影墙，适合商业广告、人像、产品拍摄。配备专业灯光系统和空调。',
      area: 120,
      facilities: ['无影墙', '专业闪光灯', '柔光箱', '背景纸', '化妆间', '空调'],
      basePrice: 300,
      status: 'active',
    },
    {
      name: 'B 棚 - 自然光棚',
      description: '落地窗采光，适合自然光人像、生活方式拍摄。北欧风格装修。',
      area: 80,
      facilities: ['落地窗', '北欧家具', '绿植', '化妆台', 'Wi-Fi'],
      basePrice: 200,
      status: 'active',
    },
    {
      name: 'C 棚 - 赛博朋克风',
      description: '霓虹灯、工业风元素，适合时尚大片、概念摄影、短视频拍摄。',
      area: 100,
      facilities: ['霓虹灯', '工业道具', '烟雾机', 'RGB灯光', '化妆间'],
      basePrice: 350,
      status: 'active',
    },
  ];

  studios.forEach((s) => {
    insertStudio.run(s.name, s.description, s.area, JSON.stringify(s.facilities), s.basePrice, s.status);
  });

  const insertTier = db.prepare(`
    INSERT INTO pricing_tiers (name, min_hours, max_hours, price_per_hour)
    VALUES (?, ?, ?, ?)
  `);

  const tiers = [
    { name: '体验档', minHours: 0, maxHours: 2, pricePerHour: 300 },
    { name: '标准档', minHours: 2, maxHours: 4, pricePerHour: 260 },
    { name: '进阶档', minHours: 4, maxHours: 8, pricePerHour: 220 },
    { name: '全天档', minHours: 8, maxHours: null, pricePerHour: 180 },
  ];

  tiers.forEach((t) => {
    insertTier.run(t.name, t.minHours, t.maxHours, t.pricePerHour);
  });

  const insertScene = db.prepare(`
    INSERT INTO scene_plans (name, description, studio_id, thumbnail, style, extra_fee)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const scenes = [
    {
      name: '极简白背景',
      description: '纯白背景+基础三灯布光，适合证件照、产品白底图',
      studioId: 1,
      thumbnail: '',
      style: '极简',
      extraFee: 0,
    },
    {
      name: '杂志人像布光',
      description: '蝴蝶光+伦勃朗光组合，高端杂志人像效果',
      studioId: 1,
      thumbnail: '',
      style: '时尚',
      extraFee: 200,
    },
    {
      name: '自然光生活',
      description: '利用落地窗光线，搭配北欧家具，营造温暖生活感',
      studioId: 2,
      thumbnail: '',
      style: '生活方式',
      extraFee: 100,
    },
    {
      name: '霓虹夜景',
      description: 'RGB霓虹灯光+烟雾效果，打造赛博朋克未来感',
      studioId: 3,
      thumbnail: '',
      style: '赛博朋克',
      extraFee: 300,
    },
  ];

  scenes.forEach((s) => {
    insertScene.run(s.name, s.description, s.studioId, s.thumbnail, s.style, s.extraFee);
  });

  const insertBooking = db.prepare(`
    INSERT INTO bookings (studio_id, photographer_name, photographer_phone, start_time, end_time, total_hours, scene_plan_id, merged_from, is_merged, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  function formatDate(d: Date, hours: number) {
    const date = new Date(d);
    date.setHours(hours, 0, 0, 0);
    return date.toISOString();
  }

  const bookings = [
    {
      studioId: 1,
      photographerName: '张明',
      photographerPhone: '13800138001',
      startTime: formatDate(today, 10),
      endTime: formatDate(today, 14),
      totalHours: 4,
      scenePlanId: 2,
      mergedFrom: '[]',
      isMerged: 0,
      status: 'booked',
    },
    {
      studioId: 2,
      photographerName: '李雪',
      photographerPhone: '13900139002',
      startTime: formatDate(tomorrow, 9),
      endTime: formatDate(tomorrow, 17),
      totalHours: 8,
      scenePlanId: 3,
      mergedFrom: '[]',
      isMerged: 0,
      status: 'booked',
    },
  ];

  bookings.forEach((b) => {
    insertBooking.run(
      b.studioId,
      b.photographerName,
      b.photographerPhone,
      b.startTime,
      b.endTime,
      b.totalHours,
      b.scenePlanId,
      b.mergedFrom,
      b.isMerged,
      b.status,
    );
  });
}

export default db;
