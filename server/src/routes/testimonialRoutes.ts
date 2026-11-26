import { Router } from 'express';
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../controllers/testimonialController.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate, getTestimonials);
router.post('/', authenticate, requireRole(['ADMIN', 'TEAM_MEMBER']), createTestimonial);
router.patch('/:id', authenticate, requireRole(['ADMIN', 'TEAM_MEMBER']), updateTestimonial);
router.delete('/:id', authenticate, requireRole(['ADMIN', 'TEAM_MEMBER']), deleteTestimonial);

export default router;
