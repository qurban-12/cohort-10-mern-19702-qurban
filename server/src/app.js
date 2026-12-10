
import express from 'express';
import cors from 'cors';
import authRoutes from './auth/auth.routes.js';
import notesRoutes from './notes/notes.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication routes
app.use('/api/auth', authRoutes);
// Notes routes
app.use('/api/notes', notesRoutes);

app.get('/', (req, res) => {
  res.send('Welcome to Notes App Server!');
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is working correctly',
    status: 'OK'
  });
});

export default app;
