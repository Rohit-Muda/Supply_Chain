import Shipment from '../models/Shipments.js';

const moveShipment = (shipment) => {
  const latChange = (Math.random() - 0.5) * 0.8;
  const lngChange = (Math.random() - 0.5) * 0.8;

  return {
    lat: parseFloat((shipment.currentLocation.lat + latChange).toFixed(4)),
    lng: parseFloat((shipment.currentLocation.lng + lngChange).toFixed(4))
  };
};

const startGPSSimulator = (io) => {
  console.log('GPS Simulator started');

  setInterval(async () => {
    try {
      const shipments = await Shipment.find();

      for (const shipment of shipments) {
        const newLocation = moveShipment(shipment);

        const updated = await Shipment.findOneAndUpdate(
          { shipmentId: shipment.shipmentId },
          { $set: { 'currentLocation.lat': newLocation.lat, 'currentLocation.lng': newLocation.lng } },
          { new: true }
        );

        io.emit('shipment-update', {
          shipmentId: updated.shipmentId,
          currentLocation: updated.currentLocation,
          status: updated.status,
          riskScore: updated.riskScore
        });
      }

    } catch (error) {
      console.error('GPS Simulator error:', error.message);
    }
  }, 3000);
};

export default startGPSSimulator;