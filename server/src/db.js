import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('localhost')
        ? false
        : { rejectUnauthorized: false },
});

export async function initDb() {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'fan' CHECK (role IN ('fan', 'admin')),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      team_a TEXT NOT NULL,
      team_b TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'live',
      current_innings INT NOT NULL DEFAULT 1,
      batting_team TEXT NOT NULL,
      sim_running BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS balls (
      id SERIAL PRIMARY KEY,
      match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      seq INT NOT NULL,
      innings INT NOT NULL,
      over_num INT NOT NULL,
      ball_in_over INT NOT NULL,
      is_legal BOOLEAN NOT NULL DEFAULT TRUE,
      batter TEXT NOT NULL,
      bowler TEXT NOT NULL,
      runs_batter INT NOT NULL DEFAULT 0,
      runs_extras INT NOT NULL DEFAULT 0,
      extra_type TEXT,
      is_wicket BOOLEAN NOT NULL DEFAULT FALSE,
      wicket_type TEXT,
      commentary TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (match_id, seq)
    );

    CREATE TABLE IF NOT EXISTS predictions (
      id SERIAL PRIMARY KEY,
      match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      innings INT NOT NULL,
      over_num INT NOT NULL,
      bucket TEXT NOT NULL CHECK (bucket IN ('0-5', '6-10', '11+')),
      points_awarded INT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (match_id, user_id, innings, over_num)
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id SERIAL PRIMARY KEY,
      match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user_name TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@krikbuzz.live';
    const adminPass = process.env.ADMIN_PASSWORD || 'Admin@1234';
    const adminHash = await bcrypt.hash(adminPass, 10);
    const fanHash = await bcrypt.hash('Fan@1234', 10);

    await pool.query(
        `INSERT INTO users (email, password_hash, name, role)
     VALUES ($1, $2, 'Match Admin', 'admin')
     ON CONFLICT (email) DO NOTHING`,
        [adminEmail, adminHash]
    );

    await pool.query(
        `INSERT INTO users (email, password_hash, name, role)
     VALUES ($1, $2, 'Demo Fan', 'fan')
     ON CONFLICT (email) DO NOTHING`,
        ['fan@krikbuzz.live', fanHash]
    );

    await pool.query(
        `INSERT INTO matches (id, team_a, team_b, status, current_innings, batting_team, sim_running)
     VALUES ('demo', 'India XI', 'Australia XI', 'live', 1, 'India XI', TRUE)
     ON CONFLICT (id) DO NOTHING`
    );
}