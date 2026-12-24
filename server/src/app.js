
import express from 'express';
import authRoutes from './routes/auth.js';
import ticketRoutes from './routes/tickets.js';
import { errorHandler } from './middleware.js';
import cors from 'cors';

const app = express();
app.use(cors({
  origin: [
    'https://helpdesk-rkbl.onrender.com',
    'http://localhost:5173'
  ],
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '20kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);

app.use((req, res) =>
  res.status(404).json({ message: 'Route not found' })
);

app.use(errorHandler);

export default app;
