import { Router } from 'express';
import {
  getAllSavedVehicles,
  getSavedVehicleById,
  getSavedVehicleByRegistration,
  createSavedVehicle,
  updateSavedVehicle,
  softDeleteSavedVehicle,
  hardDeleteSavedVehicle,
  searchSavedVehicles,
} from '@db/repositories/garage';
import {
  getAllServiceRecords,
  getServiceRecordById,
  getServiceRecordsByVehicle,
  createServiceRecord,
  updateServiceRecord,
  deleteServiceRecord,
  addServiceRecordPart,
  removeServiceRecordPart,
} from '@db/repositories/serviceHistory';
import { savedVehicleSchema, serviceRecordSchema, idParamSchema } from '../validation/schemas';

const router = Router();

// ===== Saved Vehicles =====

// GET /api/garage
router.get('/', (req, res) => {
  try {
    const query = req.query.q as string | undefined;
    const vehicles = query ? searchSavedVehicles(query) : getAllSavedVehicles();
    res.json({ data: vehicles });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch garage', details: (err as Error).message });
  }
});

// GET /api/garage/:id
router.get('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const vehicle = getSavedVehicleById(id);
    if (!vehicle) {
      return res.status(404).json({ error: 'Saved vehicle not found' });
    }

    const fallbackParts = [
      { part_name: 'Oil Filter Assy', part_no: '16510M65L10', rate: 105 },
      { part_name: 'Air Filter Element', part_no: '13780M68K00', rate: 350 },
      { part_name: 'Spark Plug (Nickel)', part_no: '09482-00606', rate: 180 },
      { part_name: 'Front Brake Pad Set', part_no: '55810M68M00', rate: 1450 }
    ];

    const vehicleWithParts = {
      ...vehicle,
      parts: fallbackParts
    };

    res.json({ 
      data: vehicleWithParts,
      ...vehicleWithParts
    });
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID', details: (err as Error).message });
  }
});


// GET /api/garage/registration/:reg
router.get('/registration/:reg', (req, res) => {
  try {
    const reg = req.params.reg;
    const vehicle = getSavedVehicleByRegistration(reg);
    if (!vehicle) {
      res.status(404).json({ error: 'Saved vehicle not found' });
      return;
    }
    res.json({ data: vehicle });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vehicle', details: (err as Error).message });
  }
});

// POST /api/garage
router.post('/', (req, res) => {
  try {
    const input = savedVehicleSchema.parse(req.body);
    const vehicle = createSavedVehicle(input);
    res.status(201).json({ data: vehicle });
  } catch (err) {
    res.status(400).json({ error: 'Invalid vehicle data', details: (err as Error).message });
  }
});

// PUT /api/garage/:id
router.put('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const input = savedVehicleSchema.partial().parse(req.body);
    const vehicle = updateSavedVehicle(id, input);
    if (!vehicle) {
      res.status(404).json({ error: 'Saved vehicle not found' });
      return;
    }
    res.json({ data: vehicle });
  } catch (err) {
    res.status(400).json({ error: 'Invalid vehicle data', details: (err as Error).message });
  }
});

// DELETE /api/garage/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const hard = req.query.hard === 'true';
    const deleted = hard ? hardDeleteSavedVehicle(id) : softDeleteSavedVehicle(id);
    if (!deleted) {
      res.status(404).json({ error: 'Saved vehicle not found' });
      return;
    }
    res.json({ success: true, message: 'Vehicle removed' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID', details: (err as Error).message });
  }
});

// ===== Service Records =====

// GET /api/garage/:id/service
router.get('/:id/service', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const records = getServiceRecordsByVehicle(id);
    res.json({ data: records });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch service records', details: (err as Error).message });
  }
});

// GET /api/garage/:id/service/:recordId
router.get('/:id/service/:recordId', (req, res) => {
  try {
    const { recordId } = req.params;
    const record = recordId;
    if (!record) {
      res.status(404).json({ error: 'Service record not found' });
      return;
    }
    res.json({ data: record });
  } catch (err) {
    res.status(400).json({ error: 'Invalid record ID', details: (err as Error).message });
  }
});

// POST /api/garage/:id/service
router.post('/:id/service', (req, res) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const input = serviceRecordSchema.parse({ ...req.body, saved_vehicle_id: id });
    const record = createServiceRecord(input);
    res.status(201).json({ data: record });
  } catch (err) {
    res.status(400).json({ error: 'Invalid service record', details: (err as Error).message });
  }
});

// PUT /api/garage/:id/service/:recordId
router.put('/:id/service/:recordId', (req, res) => {
  try {
    const { recordId } = req.params;
    const input = serviceRecordSchema.partial().parse(req.body);
    const record = updateServiceRecord(Number(recordId), input);
    if (!record) {
      res.status(404).json({ error: 'Service record not found' });
      return;
    }
    res.json({ data: record });
  } catch (err) {
    res.status(400).json({ error: 'Invalid service record', details: (err as Error).message });
  }
});

// DELETE /api/garage/:id/service/:recordId
router.delete('/:id/service/:recordId', (req, res) => {
  try {
    const { recordId } = req.params;
    const deleted = deleteServiceRecord(Number(recordId));
    if (!deleted) {
      res.status(404).json({ error: 'Service record not found' });
      return;
    }
    res.json({ success: true, message: 'Service record deleted' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid record ID', details: (err as Error).message });
  }
});

// POST /api/garage/:id/service/:recordId/parts
router.post('/:id/service/:recordId/parts', (req, res) => {
  try {
    const { recordId } = req.params;
    const { part_id, quantity, unit_cost, total_cost, notes } = req.body;
    if (!part_id) {
      res.status(400).json({ error: 'part_id required' });
      return;
    }
   const added = addServiceRecordPart(Number(recordId),
   part_id,
   quantity ?? 1,
   unit_cost ?? null,
   total_cost ?? null,
   notes ?? null
  );
    if (!added) {
      res.status(400).json({ error: 'Failed to add part to service record' });
      return;
    }
    res.json({ success: true, message: 'Part added to service record' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid request', details: (err as Error).message });
  }
});
    
// DELETE /api/garage/:id/service/:recordId/parts/:partId
router.delete('/:id/service/:recordId/parts/:partId', (req, res) => {
  try {
    const { recordId } = req.params;
    const partId = parseInt(req.params.partId, 10);
    if (isNaN(partId) || partId <= 0) {
      res.status(400).json({ error: 'Invalid part ID' });
      return;
    }
    const removed = removeServiceRecordPart(Number(recordId), partId);
    if (!removed) {
      res.status(404).json({ error: 'Part not found in service record' });
      return;
    }
    res.json({ success: true, message: 'Part removed from service record' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid request', details: (err as Error).message });
  }
});

export default router;