import { createServer } from "node:http";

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

let nextId = 3;

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  // split the path into parts
  const parts = url.pathname.split("/");
  console.log(req.method, req.url);

  if (
    req.method === "DELETE" &&
    parts.length === 4 &&
    parts[1] === "api" &&
    parts[2] === "challenges"
  ) {
    const id = Number(parts[3]);
    if (!Number.isInteger(id)) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Invalid id" }));
      return;
    }
    const index = challenges.findIndex((challenge) => challenge.id === id);
    if (index === -1) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Challenge not found" }));
      return;
    }
    challenges.splice(index, 1);
    res.statusCode = 204;
    res.end();
    return;
  }

  //  PUT ROUTE
  if (
    req.method === "PUT" &&
    parts.length === 4 &&
    parts[1] === "api" &&
    parts[2] === "challenges"
  ) {
    const id = Number(parts[3]);
    if (!Number.isInteger(id)) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Invalid id" }));
      return;
    }
    const index = challenges.findIndex((challenge) => challenge.id === id);

    if (index === -1) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Challenge not found" }));
      return;
    }
    const createdAt = challenges[index].createdAt;
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
    }
    let data: {
      title: string;
      description: string;
      startDate: string;
      durationDays: number;
    };
    try {
      data = JSON.parse(raw);
    } catch {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Invalid JSON" }));
      return;
    }
    const challenge: Challenge = {
      id: id,
      title: data.title,
      description: data.description,
      startDate: data.startDate,
      durationDays: data.durationDays,
      createdAt: createdAt,
    };
    challenges[index] = challenge;
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(challenge));
    return;
  }

  // POST ROUTE
  if (req.method === "POST" && url.pathname === "/api/challenges") {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
    }
    let data: {
      title: string;
      description: string;
      startDate: string;
      durationDays: number;
    };
    try {
      data = JSON.parse(raw);
    } catch {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Invalid JSON" }));
      return;
    }
    const challenge: Challenge = {
      id: nextId++,
      title: data.title,
      description: data.description,
      startDate: data.startDate,
      durationDays: data.durationDays,
      createdAt: new Date().toISOString(),
    };
    challenges.push(challenge);
    res.statusCode = 201;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(challenge));
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/challenges") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(challenges));
    return;
  }

  // route n1 GET
  if (req.method === "GET" && url.pathname === "/") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Hello");
    return; // response already sent, don't continue
  }
  // route n2 /api/ping
  if (req.method === "GET" && url.pathname === "/api/ping") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  // route n3 /api/time
  if (req.method === "GET" && url.pathname === "/api/time") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ now: new Date().toISOString() }));
    return;
  }

  // 404 for all others
  res.statusCode = 404;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(3000, () => {
  console.log("Сервер слушает http://localhost:3000");
});
