
import pg from "pg";

const { Pool } = pg;

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false }
    })
  : null;

export async function initializeMemory() {
  if (!pool) {
    console.warn("DATABASE_URL is missing. Memory is disabled.");
    return;
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS conversations (
      session_id TEXT PRIMARY KEY,
      history JSONB NOT NULL DEFAULT '[]',
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}

export async function getHistory(sessionId) {
  if (!pool) return [];

  const result = await pool.query(
    "SELECT history FROM conversations WHERE session_id = $1",
    [sessionId]
  );

  return result.rows[0]?.history || [];
}

export async function saveConversation(
  sessionId,
  history,
  question,
  answer
) {
  if (!pool) return;

  const updated = [
    ...history,
    { role: "user", content: question },
    { role: "model", content: answer }
  ].slice(-30);

  await pool.query(
    `INSERT INTO conversations
      (session_id, history, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (session_id)
     DO UPDATE SET
       history = EXCLUDED.history,
       updated_at = NOW()`,
    [sessionId, JSON.stringify(updated)]
  );
}

export async function closeMemory() {
  if (pool) await pool.end();
}
