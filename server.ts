import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("sports.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS matches (
    id TEXT PRIMARY KEY,
    sport TEXT,
    homeTeam TEXT,
    awayTeam TEXT,
    homeScore INTEGER,
    awayScore INTEGER,
    status TEXT,
    startTime TEXT,
    thumbnail TEXT,
    league TEXT,
    viewerCount TEXT,
    embedCode TEXT
  )
`);

// Seed initial data if empty
const count = db.prepare("SELECT COUNT(*) as count FROM matches").get() as { count: number };
if (count.count === 0) {
  const initialMatches = [
    {
      id: '1',
      sport: 'Football',
      homeTeam: 'Real Madrid',
      awayTeam: 'Manchester City',
      homeScore: 2,
      awayScore: 1,
      status: 'live',
      startTime: '20:00',
      thumbnail: 'https://picsum.photos/seed/football1/800/450',
      league: 'UEFA Champions League',
      viewerCount: '1.2M',
      embedCode: '<iframe width="100%" height="100%" src="https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>'
    },
    {
      id: '2',
      sport: 'Basketball',
      homeTeam: 'LA Lakers',
      awayTeam: 'Golden State Warriors',
      homeScore: 102,
      awayScore: 98,
      status: 'live',
      startTime: '19:30',
      thumbnail: 'https://picsum.photos/seed/basketball1/800/450',
      league: 'NBA Regular Season',
      viewerCount: '850K',
      embedCode: ''
    },
    {
      id: '3',
      sport: 'Formula 1',
      homeTeam: 'Monaco Grand Prix',
      awayTeam: 'Qualifying',
      status: 'live',
      startTime: '15:00',
      thumbnail: 'https://picsum.photos/seed/f1/800/450',
      league: 'Formula 1',
      viewerCount: '2.4M',
      embedCode: ''
    }
  ];

  const insert = db.prepare(`
    INSERT INTO matches (id, sport, homeTeam, awayTeam, homeScore, awayScore, status, startTime, thumbnail, league, viewerCount, embedCode)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const match of initialMatches) {
    insert.run(match.id, match.sport, match.homeTeam, match.awayTeam, match.homeScore, match.awayScore, match.status, match.startTime, match.thumbnail, match.league, match.viewerCount, match.embedCode);
  }
}

// Ensure sample stream is present for demo
db.prepare("UPDATE matches SET embedCode = ? WHERE id = '1' AND (embedCode IS NULL OR embedCode = '')").run('<iframe width="100%" height="100%" src="https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>');

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Routes
  app.get("/api/matches", (req, res) => {
    const matches = db.prepare("SELECT * FROM matches").all();
    res.json(matches);
  });

  app.post("/api/matches", (req, res) => {
    const { id, sport, homeTeam, awayTeam, homeScore, awayScore, status, startTime, thumbnail, league, viewerCount, embedCode } = req.body;
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO matches (id, sport, homeTeam, awayTeam, homeScore, awayScore, status, startTime, thumbnail, league, viewerCount, embedCode)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id || Math.random().toString(36).substr(2, 9), sport, homeTeam, awayTeam, homeScore, awayScore, status, startTime, thumbnail, league, viewerCount, embedCode);
    res.json({ success: true });
  });

  app.delete("/api/matches/:id", (req, res) => {
    db.prepare("DELETE FROM matches WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    // Simple mock authentication for demo purposes
    if (username === "admin" && password === "admin123") {
      res.json({ success: true, token: "mock-token-123" });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.resolve(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
