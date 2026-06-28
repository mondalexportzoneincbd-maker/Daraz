import { 
  uploadFiles, 
  createProject, 
  validateProject, 
  getProjectStatus, 
  healthCheck 
} from '../controllers/projectController.js';
import express from 'express';

const router = express.Router();

// Health check
router.get('/health', healthCheck);

// Project status
router.get('/status', getProjectStatus);

// Main project initiation endpoint
router.post('/create', uploadFiles, validateProject, createProject);

export default router;