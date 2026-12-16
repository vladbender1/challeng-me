import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { Pool } from "pg";

const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT ?? 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

type Challenge = {
  id: number;
  title: string;
  description: string;
  /** Дата старта в формате YYYY-MM-DD */
  startDate: string;
  durationDays: number;
  /** ISO-время создания, выставляет сервер */
  createdAt: string;
};

const challenges: Challenge[] = [
  {
    id: 1,
    title: "Вставать в 8 утра",
    description: "Подъём в 8 и не спать как минимум до 10 утра",
    startDate: "2026-10-23",
    durationDays: 10,
    createdAt: "2026-10-23T06:01:37.249854Z",
  },
  {
    id: 2,
    title: "Писать дневник",
    description: "Записывать что произошло за день",
    startDate: "2026-10-23",
    durationDays: 10,
    createdAt: "2026-10-23T06:01:37.249854Z",
  },
];

const app = express();

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

app.use(express.json());

const validateChallenge = (body: any): string | null => {
  const title = body?.title;
  const description = body?.description;
  const startDate = body?.startDate;
  const durationDays = body?.durationDays;

  if (typeof title !== "string" || title.trim() === "") {
    return "title is required";
  }
  if (typeof description !== "string") {
    return "description need to be string";
  }
  if (typeof startDate !== "string" || startDate.trim() === "") {
    return "startDate is required";
  }
  if (!Number.isInteger(durationDays) || durationDays <= 0) {
    return "durationDays need to be number bigger then 0";
  }
  return null;
};
let nextId = 3;

// POST route
app.post("/api/challenges", async (req, res) => {
  const error = validateChallenge(req.body);
  if (error) {
    res.status(400).json({ error });
    return;
  }
  const { title, description, startDate, durationDays } = req.body;

  const result = await pool.query(
    `INSERT INTO challenges (title, description, start_date, duration_days)
    VALUES ($1, $2, $3, $4)
    RETURNING id, title, description,
    start_date::text as "startDate",
    duration_days AS "durationDays",
    created_at AS "createdAt"`,
    [title, description, startDate, durationDays],
  );
  res.status(201).json(result.rows[0]);
});
// else {
//   const challenge: Challenge = {
//     id: nextId++,
//     title: req.body.title,
//     description: req.body.description,
//     startDate: req.body.startDate,
//     durationDays: req.body.durationDays,
//     createdAt: new Date().toISOString(),
//   };
//   challenges.push(challenge);
//   res.status(201).json(challenge);
// }

//PUT route
app.put("/api/challenges/:id", async (req, res) => {
  const error = validateChallenge(req.body);
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({
      error: "Invalid id",
    });
    return;
  }
  if (error) {
    res.status(400).json({ error });
    return;
  }
  const { title, description, startDate, durationDays } = req.body;

  const result = await pool.query(
    `UPDATE challenges SET title = $1,
        description = $2,
        start_date = $3,
        duration_days = $4
    WHERE id = $5
    RETURNING id, title, description,
    start_date::text as "startDate",
    duration_days AS "durationDays",
    created_at AS "createdAt"`,
    [title, description, startDate, durationDays, id],
  );
  if (result.rows.length === 0) {
    res.status(404).json({ error: "Challenge not found" });
    return;
  }
  res.status(200).json(result.rows[0]);
  // const index = challenges.findIndex((challenge) => challenge.id === id);
  // if (index === -1) {
  //   res.status(404).json({ error: "Challenge not found" });
  //   return;
  // }
  // const createdAt = challenges[index].createdAt;
  // const challenge: Challenge = {
  //   id: id,
  //   title: req.body.title,
  //   description: req.body.description,
  //   startDate: req.body.startDate,
  //   durationDays: req.body.durationDays,
  //   createdAt: createdAt,
  // };
  // challenges[index] = challenge;
  // res.status(200).json(challenge);
});

// GET route
app.get("/api/challenges", async (req, res) => {
  const result = await pool.query(`
  SELECT id, title, description, start_date::text AS "startDate", duration_days AS "durationDays", created_at AS "createdAt"
  FROM challenges
  ORDER BY id
`);

  res.json(result.rows);
});

app.get("/", (req, res) => {
  res.send("Hello");
});
app.get("/api/ping", (req, res) => {
  res.json({ ok: true });
});
app.get("/api/time", (req, res) => {
  res.json({ now: new Date().toISOString() });
});

//DELETE route
app.delete("/api/challenges/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({
      error: "Invalid id",
    });
    return;
  }

  const result = await pool.query(
    `
  DELETE FROM challenges WHERE id = $1
`,
    [id],
  );
  if (result.rowCount === 0) {
    res.status(404).json({ error: "Challenge not found" });
    return;
  }
  res.status(204).end();
});

// 404 route
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// middleware
app.use(
  (
    err: Error & { type?: string },
    req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    console.error(err); // to see error by myself

    if (err.type === "entity.parse.failed") {
      res.status(400).json({ error: "Invalid JSON" });
      return;
    }

    res.status(500).json({ error: "Internal server error" });
  },
);

app.listen(3000, () => {
  console.log("Сервер слушает http://localhost:3000");
});
