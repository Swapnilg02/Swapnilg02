import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'subletx.db');
const db = new Database(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    subscription_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    price_per_day REAL NOT NULL,
    total_days INTEGER NOT NULL,
    remaining_days INTEGER NOT NULL,
    is_available BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (subscription_id) REFERENCES subscriptions (id)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    buyer_id INTEGER NOT NULL,
    seller_id INTEGER NOT NULL,
    listing_id INTEGER NOT NULL,
    days_purchased INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, completed, cancelled
    escrow_held BOOLEAN DEFAULT 1,
    access_credentials TEXT, -- JSON string with temp credentials
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users (id),
    FOREIGN KEY (seller_id) REFERENCES users (id),
    FOREIGN KEY (listing_id) REFERENCES listings (id)
  );
`);

// Insert some sample subscriptions
const insertSubscription = db.prepare(`
  INSERT OR IGNORE INTO subscriptions (name, category) VALUES (?, ?)
`);

const subscriptions = [
  ['Netflix', 'Entertainment'],
  ['Spotify', 'Music'],
  ['Canva Pro', 'Design'],
  ['Adobe Creative Cloud', 'Design'],
  ['ChatGPT Plus', 'AI'],
  ['VPN Unlimited', 'Security'],
  ['Gaming Pass', 'Gaming'],
  ['Figma', 'Design'],
  ['Notion', 'Productivity'],
  ['Zoom Pro', 'Communication']
];

subscriptions.forEach(([name, category]) => {
  insertSubscription.run(name, category);
});

export default db;