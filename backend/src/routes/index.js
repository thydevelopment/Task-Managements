import express from "express";
import userRoute from './userRoute.js'
import projectRoute from './projectRoute.js'
import taskRoute from './taskRoute.js'
const router = express.Router();

router.use('/user', userRoute)
router.use('/project', projectRoute)
router.use('/task', taskRoute)

export default router;
