
import express from "express";
import { createProject, updateProject, deleteProject, projectList } from "../controllers/project/projectController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { createProjectSchema, updateProjectSchema } from "../validators/projectValidator.js";

const router = express.Router();

router.get('/', protect, projectList);
router.post('/', protect, authorizeRoles("Project Manager"), validate(createProjectSchema), createProject);
router.patch('/:id', protect, authorizeRoles("Project Manager"), validate(updateProjectSchema), updateProject);
router.delete('/:id', protect, authorizeRoles("Project Manager"), deleteProject);

export default router;
