import { Router } from 'express';
import { getDatabase } from '../../db/client.js';

const router = Router();

// GET /api/overlays - returns active telemetry background overlays
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    const overlays = db.prepare(`
      SELECT id, type, svg_content, position, size, animation, opacity, color_theme, z_index
      FROM telemetry_background_overlays
      WHERE is_active = 1
      ORDER BY z_index ASC
    `).all();
    res.json({ data: overlays });
  } catch (err) {
    console.error('Overlays fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch overlays', details: (err as Error).message });
  }
});

export default router;
