import express from 'express';
import cors from 'cors';
import { config } from './config/config.js';
import pdfRoutes from './routes/pdf.routes.js';

const app = express();

// Middleware
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'PDF Filler API is running' });
});

// API routes
app.use('/api', pdfRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 PDF Filler API server running on port ${PORT}`);
  console.log(`📧 Postmark configured: ${config.postmark.serverToken ? 'Yes' : 'No (set POSTMARK_SERVER_TOKEN)'}`);
  console.log(`📄 PDF Template: ${config.pdf.templatePath}`);
  console.log(`🌐 Server ready at http://localhost:${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please stop the other process or change the PORT in .env`);
  } else {
    console.error('❌ Server error:', err);
  }
  process.exit(1);
});

