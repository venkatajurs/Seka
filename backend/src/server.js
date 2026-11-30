import express from 'express';
import cors from 'cors';
import sessionRoutes from './routes/sessions.js';

const app = express();
const PORT = process.env.PORT || 3001;

// CORS configuration - supports local dev and container origins
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Mount API routes
app.use('/api/v1', sessionRoutes);

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'seka-backend',
    isDemoMode: process.env.DEMO_MODE !== 'false',
    message: 'SEKA backend is healthy and running.'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[SEKA Backend] Server listening on http://0.0.0.0:${PORT}`);
  console.log(`[SEKA Backend] Health check: http://localhost:${PORT}/api/v1/health`);
});
