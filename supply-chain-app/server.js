import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import shipmentRoutes from './routes/shipments.js';
import hubRoutes from './routes/hubs.js'

import http from 'http';
import {Server} from 'socket.io';

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

app.use('/api/shipments', shipmentRoutes);
app.use('/api/hubs', hubRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Supply Chain API is running' });
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

import startGPSSimulator from './simulator/gpsSimulator.js';
import startDisruptionSimulator from './simulator/disruptionSimulator.js';

startGPSSimulator(io);
startDisruptionSimulator(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default io;