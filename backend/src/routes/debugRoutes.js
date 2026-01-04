import { Router } from 'express';
import { firebaseInfo } from '../controllers/debugController.js';

const router = Router();

// GET /debug/firebase?email=someone@example.com
router.get('/firebase', firebaseInfo);

export default router;
