import { Router } from 'express';
import {
  getAllParts,
  getPartById,
  getPartsByCategory,
  getPartsBySubcategory,
  getPartByOemNumber,
  getPartWithCompatibility,
  createPart,
  updatePart,
  deletePart,
  searchParts,
  getCategories,
  getSubcategories,
  addPartCompatibility,
  removePartCompatibility,
} from '@db/repositories/parts';
import { partSchema, idParamSchema } from '../validation/schemas';

const router = Router();

// GET /api/parts
router.get('/', (req, res) => {
  try {
    const query = req.query.q as string | undefined;
    const category = req.query.category as string | undefined;
    const subcategory = req.query.subcategory as string | undefined;
    const oem = req.query.oem as string | undefined;

    let parts;
    if (oem) {
      const part = getPartByOemNumber(oem);
      parts = part ? [part] : [];
    } else if (subcategory) {
      parts = getPartsBySubcategory(subcategory);
    } else if (category) {
      parts = getPartsByCategory(category);
    } else if (query) {
      parts = searchParts(query, category);
    } else {
      parts = getAllParts();
    }
    res.json({ data: parts });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch parts', details: (err as Error).message });
  }
});

// GET /api/parts/:id
router.get('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const part = getPartWithCompatibility(id);
    if (!part) {
      res.status(404).json({ error: 'Part not found' });
      return;
    }
    res.json({ data: part });
  } catch (err) {
    res.status(400).json({ error: 'Invalid part ID', details: (err as Error).message });
  }
});

// GET /api/parts/categories
router.get('/categories', (req, res) => {
  try {
    res.json({ data: getCategories() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories', details: (err as Error).message });
  }
});

// GET /api/parts/subcategories/:category
router.get('/subcategories/:category', (req, res) => {
  try {
    const category = req.params.category;
    const subcats = getSubcategories(category);
    res.json({ data: subcats });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch subcategories', details: (err as Error).message });
  }
});

// POST /api/parts
router.post('/', (req, res) => {
  try {
    const input = partSchema.parse(req.body);
    const part = createPart(input);
    res.status(201).json({ data: part });
  } catch (err) {
    res.status(400).json({ error: 'Invalid part data', details: (err as Error).message });
  }
});

// PUT /api/parts/:id
router.put('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const input = partSchema.partial().parse(req.body);
    const part = updatePart(id, input);
    if (!part) {
      res.status(404).json({ error: 'Part not found' });
      return;
    }
    res.json({ data: part });
  } catch (err) {
    res.status(400).json({ error: 'Invalid part data', details: (err as Error).message });
  }
});

// DELETE /api/parts/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = deletePart(id);
    if (!deleted) {
      res.status(404).json({ error: 'Part not found' });
      return;
    }
    res.json({ success: true, message: 'Part deleted' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid part ID', details: (err as Error).message });
  }
});

// POST /api/parts/:id/compatibility
router.post('/:id/compatibility', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const {
      variant_id,
      engine_id,
      generation_id,
      model_id,
      manufacturer_id,
      start_year,
      end_year,
      fitment_type,
      confidence,
      notes,
      source,
      verified,
    } = req.body;

    const added = addPartCompatibility(id, {
      variant_id: variant_id ?? null,
      engine_id: engine_id ?? null,
      generation_id: generation_id ?? null,
      model_id: model_id ?? null,
      manufacturer_id: manufacturer_id ?? null,
      start_year: start_year ?? null,
      end_year: end_year ?? null,
      fitment_type: fitment_type ?? 'exact',
      confidence: confidence ?? 80,
      notes: notes ?? null,
      source: source ?? 'sample',
      verified: verified ?? false,
    });

    if (!added) {
      res.status(400).json({ error: 'Failed to add compatibility' });
      return;
    }
    res.json({ success: true, message: 'Compatibility added' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid request', details: (err as Error).message });
  }
});

// DELETE /api/parts/:id/compatibility
router.delete('/:id/compatibility', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const variant_id = req.body.variant_id ?? null;
    const engine_id = req.body.engine_id ?? null;
    const removed = removePartCompatibility(id, variant_id, engine_id);
    if (!removed) {
      res.status(404).json({ error: 'Compatibility not found' });
      return;
    }
    res.json({ success: true, message: 'Compatibility removed' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid request', details: (err as Error).message });
  }
});

export default router;