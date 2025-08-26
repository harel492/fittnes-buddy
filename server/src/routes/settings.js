import express from 'express';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// TODO: Implement settings routes
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Settings route - implementation pending'
  });
});

export default router;
