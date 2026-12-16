import { Pool } from 'pg'

const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT ?? 5432),
  database: 'postgres',
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

const result = await pool.query("SELECT * FROM books ORDER BY id");

console.log(result.rows);
console.log("строк:", result.rowCount);

await pool.end();
