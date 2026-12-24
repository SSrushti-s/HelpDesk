
import express from 'express';
import authRoutes from './routes/auth.js';
import ticketRoutes from './routes/tickets.js';
import { errorHandler } from './middleware.js';

const app = express();

app.use(express.json({ limit: '20kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);

app.use((req, res) =>
  res.status(404).json({ message: 'Route not found' })
);

app.use(errorHandler);

export default app;
