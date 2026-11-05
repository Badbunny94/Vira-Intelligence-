import { Router } from 'express';
import {
  getAllServiceIntervals,
  getServiceIntervalById,
  getServiceIntervalsByVariant,
  getServiceIntervalsByEngine,
  createServiceInterval,
  updateServiceInterval,
  deleteServiceInterval,
  addServiceIntervalPart,
  removeServiceIntervalPart,
  getServiceTypes,
} from '@db/repositories/serviceIntervals';
import { idParamSchema } from '../validation/schemas';

const router = Router();

// GET /api/service-intervals
router.get('/', (req, res) => {
  try {
    const variantId = req.query.variant_id ? parseInt(req.query.variant_id as string, 10) : undefined;
    const engineId = req.query.engine_id ? parseInt(req.query.engine_id as string, 10) : undefined;
    const serviceType = req.query.service_type as string | undefined;

    let intervals;
    if (engineId) {
      intervals = getServiceIntervalsByEngine(engineId);
    } else if (variantId) {
      intervals = getServiceIntervalsByVariant(variantId);
    } else {
      intervals = getAllServiceIntervals();
    }

    if (serviceType) {
      intervals = intervals.filter(i => i.service_type === serviceType);
    }

    res.json({ data: intervals });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch service intervals', details: (err as Error).message });
  }
});

// GET /api/service-intervals/:id
router.get('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const interval = getServiceIntervalById(id);
    if (!interval) {
      res.status(404).json({ error: 'Service interval not found' });
      return;
    }
    res.json({ data: interval });
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID', details: (err as Error).message });
  }
});

// GET /api/service-intervals/types
router.get('/types', (req, res) => {
  try {
    res.json({ data: getServiceTypes() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch service types', details: (err as Error).message });
  }
});

// POST /api/service-intervals
router.post('/', (req, res) => {
  try {
    const interval = createServiceInterval(req.body);
    res.status(201).json({ data: interval });
  } catch (err) {
    res.status(400).json({ error: 'Invalid service interval', details: (err as Error).message });
  }
});

// PUT /api/service-intervals/:id
router.put('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const interval = updateServiceInterval(id, req.body);
    if (!interval) {
      res.status(404).json({ error: 'Service interval not found' });
      return;
    }
    res.json({ data: interval });
  } catch (err) {
    res.status(400).json({ error: 'Invalid service interval', details: (err as Error).message });
  }
});

// DELETE /api/service-intervals/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const deleted = deleteServiceInterval(id);
    if (!deleted) {
      res.status(404).json({ error: 'Service interval not found' });
      return;
    }
    res.json({ success: true, message: 'Service interval deleted' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID', details: (err as Error).message });
  }
});

// POST /api/service-intervals/:id/parts
router.post('/:id/parts', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const { part_id, quantity, is_mandatory, condition, notes, sort_order } = req.body;
    if (!part_id) {
      res.status(400).json({ error: 'part_id required' });
      return;
    }
    const added = addServiceIntervalPart(
      id,
      part_id,
      quantity ?? 1,
      is_mandatory ?? true,
      condition ?? null,
      notes ?? null,
      sort_order ?? 0
    );
    if (!added) {
      res.status(400).json({ error: 'Failed to add part to service interval' });
      return;
    }
    res.json({ success: true, message: 'Part added to service interval' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid request', details: (err as Error).message });
  }
});

// DELETE /api/service-intervals/:id/parts/:partId
router.delete('/:id/parts/:partId', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const partId = parseInt(req.params.partId, 10);
    if (isNaN(partId) || partId <= 0) {
      res.status(400).json({ error: 'Invalid part ID' });
      return;
    }
    const removed = removeServiceIntervalPart(id, partId);
    if (!removed) {
      res.status(404).json({ error: 'Part not found in service interval' });
      return;
    }
    res.json({ success: true, message: 'Part removed from service interval' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid request', details: (err as Error).message });
  }
});

export default router;