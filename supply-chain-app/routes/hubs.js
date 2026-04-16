import express from 'express';
import Hub from '../models/Hub.js';
import Shipment from '../models/Shipments.js';
import io from '../server.js';

const router = express.Router();

// GET all hubs
router.get('/', async (req, res) => {
  try {
    const hubs = await Hub.find();
    res.json(hubs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET reroute options for a specific hub
router.get('/:hubId/reroute', async (req, res) => {
  try {
    const hub = await Hub.findOne({ hubId: req.params.hubId });
    if (!hub) return res.status(404).json({ message: 'Hub not found' });

    const scored = hub.alternateRoutes.map(route => ({
      ...route.toObject(),
      score: Math.round((route.reliabilityScore * 0.6) - (route.extraTimeMins * 0.04))
    }));

    scored.sort((a, b) => b.score - a.score);
    res.json({ hub: hub.name, recommendations: scored });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH update hub congestion (used by simulator later)
router.patch('/:hubId', async (req, res) => {
  try {
    const updated = await Hub.findOneAndUpdate(
      { hubId: req.params.hubId },
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Hub not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:hubId/simulate-disruption', async (req, res) => {
  try {
    const hub = await Hub.findOne({ hubId: req.params.hubId });
    if (!hub) return res.status(404).json({ message: 'Hub not found' });

    await Hub.findOneAndUpdate(
      { hubId: req.params.hubId },
      { $set: { congestionLevel: 92, isDisrupted: true } }
    );

    const affectedShipments = await Shipment.find({ transitHubs: hub.name });

    io.emit('disruption-alert', {
      hubId: hub.hubId,
      hubName: hub.name,
      congestionLevel: 92,
      affectedShipments: affectedShipments.map(s => ({
        shipmentId: s.shipmentId,
        origin: s.origin,
        destination: s.destination,
        carrier: s.carrier
      })),
      timestamp: new Date().toISOString()
    });

    res.json({ message: `Disruption simulated for ${hub.name}`, affected: affectedShipments.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;