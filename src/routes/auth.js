import express from 'express';
import { authContoller } from '../controller/auth.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get authenticated user details
router.get('/get-user', isAuthenticated, authContoller);

// Register user
router.post('/signup', authContoller);

// Login user
router.post('/signin', authContoller);

// Logout user
router.post('/signout', authContoller);

export default router;
