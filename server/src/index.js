const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const { connectDB, getDBStatus } = require('./config/db');
const { initSocket } = require('./config/socket');
const { initExecutionQueue, getQueueStatus } = require('./queues/executionQueue');
const { probeLangGraph } = require('./agents/orchestrator');

const authRoutes = require('./routes/authRoutes');
const workflowRoutes = require('./routes/workflowRoutes');
const executionRoutes = require('./routes/executionRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const server = http.createServer(app);

// Security & Utility Middlewares
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: [env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// Rate Limiter for Auth Routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' }
});

// API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/notifications', notificationRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    db: getDBStatus(),
    queue: getQueueStatus(),
    langGraph: probeLangGraph(),
    env: env.NODE_ENV
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Agentic AI Automation Platform (Agentflow_AI) API Server' });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[Error Middleware]', err);

  const statusCode = err.statusCode || (err.code === 'INTEGRATION_NOT_CONNECTED' || err.code === 'AUTH_EXPIRED' ? 400 : 500);
  
  res.status(statusCode).json({
    success: false,
    code: err.code || 'INTERNAL_ERROR',
    message: err.message || 'An unexpected error occurred on the server',
    details: err.details || null,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Initialize Socket.IO and BullMQ Queue
initSocket(server);
initExecutionQueue();

// Start Server
const PORT = env.PORT;
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` Agentflow_AI Server running on port ${PORT}`);
    console.log(` Environment: ${env.NODE_ENV}`);
    console.log(` Client URL: ${env.CLIENT_URL}`);
    console.log(` LangGraph Status: ${probeLangGraph()}`);
    console.log(`====================================================`);
  });
});

module.exports = { app, server };
