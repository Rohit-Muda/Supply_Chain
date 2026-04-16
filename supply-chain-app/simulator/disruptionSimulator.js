import Hub from '../models/Hub.js';
import Shipment from '../models/Shipments.js';

const startDisruptionSimulator = (io) => {
  console.log('Disruption Simulator started');

  setInterval(async () => {
    try {
      const hubs = await Hub.find();

      const randomHub = hubs[Math.floor(Math.random() * hubs.length)];

      const spike = Math.random() > 0.5;
      const newCongestion = spike
        ? Math.floor(Math.random() * 30) + 70
        : Math.floor(Math.random() * 40) + 15;

      const isDisrupted = newCongestion > 70;

      await Hub.findOneAndUpdate(
        { hubId: randomHub.hubId },
        { $set: { congestionLevel: newCongestion, isDisrupted } }
      );

      io.emit('hub-update', {
        hubId: randomHub.hubId,
        name: randomHub.name,
        congestionLevel: newCongestion,
        isDisrupted
      });

      if (isDisrupted) {
        const affectedShipments = await Shipment.find({
          transitHubs: randomHub.name
        });

        for (const shipment of affectedShipments) {
          const newRisk = Math.min(100, shipment.riskScore + Math.floor(Math.random() * 30) + 20);
          const newStatus = newRisk >= 70 ? 'delayed' : 'at-risk';

          await Shipment.findOneAndUpdate(
            { shipmentId: shipment.shipmentId },
            { $set: { riskScore: newRisk, status: newStatus } }
          );
        }

        io.emit('disruption-alert', {
          hubId: randomHub.hubId,
          hubName: randomHub.name,
          congestionLevel: newCongestion,
          affectedShipments: affectedShipments.map(s => ({
            shipmentId: s.shipmentId,
            origin: s.origin,
            destination: s.destination,
            carrier: s.carrier
          })),
          timestamp: new Date().toISOString()
        });

        console.log(`DISRUPTION: ${randomHub.name} — ${affectedShipments.length} shipments affected`);
      }

    } catch (error) {
      console.error('Disruption Simulator error:', error.message);
    }
  }, 20000);
};

export default startDisruptionSimulator;