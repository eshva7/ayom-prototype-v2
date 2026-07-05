import app from './server/src/index';
import express from 'express';
import path from 'path';
import dotenv from 'dotenv';

// Load environmental variables
dotenv.config();

const PORT = process.env.PORT || 3001;

// Service Frontend Static Distribution bundle in production environments
const distPath = path.resolve(process.cwd(), 'dist');
app.use(express.static(distPath));

// HTML5 History API Routing fallback for client side routing
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    next();
    return;
  }
  const indexHtml = path.resolve(distPath, 'index.html');
  res.sendFile(indexHtml);
});

// App Startup Listener
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`✦ VYOM AI SERVER STARTING`);
  console.log(`✦ Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✦ Local URL: http://localhost:${PORT}`);
  console.log(`✦ API Endpoint: http://localhost:${PORT}/api/v1`);
  console.log(`==================================================`);
});

