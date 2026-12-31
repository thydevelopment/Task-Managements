import express from 'express';
import { createTask, updateTask, deleteTask, taskList, getProjectMembers } from '../../src/controllers/task/taskController.js';
import { createTaskValidator, updateTaskValidator } from '../validators/taskValidator.js';
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get('/', taskList);
router.post('/',protect,  authorizeRoles("Project Manager"), validate(createTaskValidator), createTask);
router.patch('/:id', protect, authorizeRoles("Project Manager", "Team Member"), validate(updateTaskValidator), updateTask);
router.delete('/:id', protect, authorizeRoles("Project Manager"), deleteTask);
router.get('/:projectId', getProjectMembers);

export default router;  