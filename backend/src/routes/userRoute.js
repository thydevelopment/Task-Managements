import express from "express";
import { createNewUser, userLogin, userLogut, currentProfile, userList, deleteMember, uploadProfileImage } from "../controllers/user/userController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { registerSchema } from "../validators/authValidator.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();
router.post('/login', userLogin);
router.post( '/register', validate(registerSchema), createNewUser );
router.post('/logout', protect,userLogut);
router.post('/profile', upload.single("profileImage"), protect,uploadProfileImage);
router.get('/profile', protect, currentProfile);
router.get('/team-members', protect, userList);
router.delete('/:id', protect, deleteMember);

export default router;