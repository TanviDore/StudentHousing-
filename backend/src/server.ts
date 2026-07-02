import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import propertyRoutes from './routes/properties';
import roommateRoutes from './routes/roommates';
import chatRoutes from './routes/chat';
import expenseRoutes from './routes/expenses';
import complaintRoutes from './routes/complaints';
import communityRoutes from './routes/community';
import analyticsRoutes from './routes/analytics';
import { setupSocketHandlers } from './socket/chatSocket';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Configure Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: '*', // For development flexibility
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Test route
app.get('/', (req, res) => {
  res.json({
    message: 'UniNest Hub API Server is running!',
    healthCheck: 'http://localhost:5000/health',
    frontendUrl: 'http://localhost:3000',
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'UP', timestamp: new Date() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/roommates', roommateRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/analytics', analyticsRoutes);

// Setup Socket.IO Event Handlers
setupSocketHandlers(io);

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
