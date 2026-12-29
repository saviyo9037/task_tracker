import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  taskSummary,
  updateTask,
} from '../controllers/taskController.js';

const router = Router();
router.use(requireAuth);
router.use(requireCsrf);
router.get('/', listTasks);
router.post('/', createTask);
router.get('/summary', taskSummary);
router.get('/:id', getTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
