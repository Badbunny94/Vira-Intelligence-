// src/api/routes/agent.ts
import { Router } from 'express';
import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';

const router = Router();
const dbPath = resolve(process.cwd(), 'database.sqlite');

router.post('/', (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const db = new DatabaseSync(dbPath, { readOnly: true });

    // Extract keywords from user prompt for flexible matching
    const keywords = prompt.toLowerCase().split(' ').filter((w: string) => w.length > 2);
    let matchedParts: any[] = [];

    if (keywords.length > 0) {
      const placeholders = keywords.map(() => `part_name LIKE ? OR vehicle LIKE ?`).join(' OR ');
      const params = keywords.flatMap((kw: string) => [`%${kw}%`, `%${kw}%`]);

      matchedParts = db.prepare(`
        SELECT DISTINCT part_name, part_no, vehicle, rate
        FROM parts
        WHERE ${placeholders}
        LIMIT 10
      `).all(...params);
    }

    // Fallback if no specific keyword matched
    if (matchedParts.length === 0) {
      matchedParts = db.prepare(`SELECT part_name, part_no, vehicle, rate FROM parts LIMIT 5`).all();
    }

    const responseText = matchedParts.length > 0
      ? `Found ${matchedParts.length} matching catalog items for your query:`
      : `No exact catalog match found, but inspection systems are online.`;

    res.json({
      reply: responseText,
      parts: matchedParts
    });
  } catch (err) {
    res.status(500).json({ error: 'AI Agent query failed', details: (err as Error).message });
  }
});

export default router;
