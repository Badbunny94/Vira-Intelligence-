import { Router } from 'express';
import {
  getAllEngines,
  getEngineById,
  getEngineByCode,
  getEnginesByFamily,
  getEnginesByManufacturer,
  getEngineWithFitments,
  createEngine,
  updateEngine,
  deleteEngine,
  searchEngines,
} from '@db/repositories/engines';
import { engineSchema, idParamSchema } from '../validation/schemas';

const router = Router();

// GET /api/engines
router.get('/', (req, res) => {
  try {
    const query = req.query.q as string | undefined;
    const manufacturer = req.query.manufacturer as string | undefined;
    const family = req.query.family as string | undefined;

    let engines;
    if (query) {
      engines = searchEngines(query);
    } else if (manufacturer) {
      engines = getEnginesByManufacturer(manufacturer);
    } else if (family) {
      engines = getEnginesByFamily(family);
    } else {
      engines = getAllEngines();
    }
    res.json({ data: engines });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch engines', details: (err as Error).message });
  }
});

// GET /api/engines/:id
router.get('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const engine = getEngineWithFitments(id);
    if (!engine) {
      res.status(404).json({ error: 'Engine not found' });
      return;
    }
    res.json({ data: engine });
  } catch (err) {
    res.status(400).json({ error: 'Invalid engine ID', details: (err as Error).message });
  }
});

// GET /api/engines/code/:code
router.get('/code/:code', (req, res) => {
  try {
    const code = req.params.code;
    const engine = getEngineByCode(code);
    if (!engine) {
      res.status(404).json({ error: 'Engine not found' });
      return;
    }
    const full = getEngineWithFitments(engine.id);
    res.json({ data: full });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch engine', details: (err as Error).message });
  }
});

// POST /api/engines
router.post('/', (req, res) => {
  try {
    const input = engineSchema.parse(req.body);
    const engine = createEngine(input);
    res.status(201).json({ data: engine });
  } catch (err) {
    res.status(400).json({ error: 'Invalid engine data', details: (err as Error).message });
  }
});

// PUT /api/engines/:id
router.put('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const input = engineSchema.partial().parse(req.body);
    const engine = updateEngine(id, input);
    if (!engine) {
      res.status(404).json({ error: 'Engine not found' });
      return;
    }
    res.json({ data: engine });
  } catch (err) {
    res.status(400).json({ error: 'Invalid engine data', details: (err as Error).message });
  }
});

// DELETE /api/engines/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = deleteEngine(id);
    if (!deleted) {
      res.status(404).json({ error: 'Engine not found' });
      return;
    }
    res.json({ success: true, message: 'Engine deleted' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid engine ID', details: (err as Error).message });
  }
});

export default router;