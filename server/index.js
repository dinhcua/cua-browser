require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const BrowserController = require('./mcp-browser');
const Agent = require('./agent');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3001;

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  let currentAgent = null;
  let currentBrowser = null;

  socket.on('start_task', async (data) => {
    const { task } = data;
    console.log('Starting task:', task);

    if (!process.env.OPENAI_API_KEY) {
      socket.emit('error', {
        message: 'OPENAI_API_KEY is not set. Please add it to .env file.',
      });
      return;
    }

    try {
      // Initialize browser
      currentBrowser = new BrowserController();
      await currentBrowser.launch();

      // Initialize agent
      currentAgent = new Agent(process.env.OPENAI_API_KEY);

      socket.emit('task_started', { task });

      // Run agent with step callback
      const result = await currentAgent.run(task, currentBrowser, (step) => {
        socket.emit('step', {
          ...step,
          timestamp: Date.now(),
        });
      });

      socket.emit('task_done', {
        summary: result.summary,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.error('Task error:', err);
      socket.emit('error', { message: err.message });
    } finally {
      // Clean up
      if (currentBrowser) {
        await currentBrowser.close();
        currentBrowser = null;
      }
      currentAgent = null;
    }
  });

  socket.on('stop_task', () => {
    console.log('Stopping task');
    if (currentAgent) {
      currentAgent.abort();
    }
  });

  socket.on('disconnect', async () => {
    console.log('Client disconnected:', socket.id);
    if (currentAgent) currentAgent.abort();
    if (currentBrowser) {
      await currentBrowser.close();
      currentBrowser = null;
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
