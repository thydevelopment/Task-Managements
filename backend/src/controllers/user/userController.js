 
import bcrypt from 'bcryptjs';
import User from '../../models/userModel.js';
import asyncHandler from 'express-async-handler';
import { signAuthtoken } from '../../utils/token.js';
import { setAuthCookies, clearAuthCookie } from '../../utils/cookie.js';


// Create new account
export const createNewUser = asyncHandler(async (req, res) => {
    const { fullname, email, password } = req.body;

    if (!fullname || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required fields."
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 6 characters long."
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid email address."
        });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(409).json({
            success: false,
            message: "This email is already registered."
        });
    }

    const user = await User.create({
        fullname,
        email,
        password,
        role: "Team Member"
    });

    return res.status(201).json({
        success: true,
        message: "User created successfully.",
        data: {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage
        }
    });
});

// Login account
export const userLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
    }

    const matched = await bcrypt.compare(password, user.password);

    if (!matched) {
        return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
    }

    const token = signAuthtoken(user);
    setAuthCookies(res, token);

    return res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        data: {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage
        }
    });
});

// Logout
export const userLogut = asyncHandler(async (req, res) => {
    clearAuthCookie(res);

    return res.status(200).json({
        success: true,
        message: 'Logged out successfully'
    });
});

// Get current profile
export const currentProfile = asyncHandler(async (req, res) => {
    const profile = await User.findById(req.user._id);

    if (!profile) {
        return res.status(404).json({
            success: false,
            message: 'User profile not found.'
        });
    }

    return res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully.',
        data: {
            _id: profile._id,
            fullname: profile.fullname,
            email: profile.email,
            role: profile.role,
            profileImage: profile.profileImage
        }
    });
});

// Upload profile image
export const uploadProfileImage = asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please select an image."
        });
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
            profileImage: `/uploads/profiles/${req.file.filename}`
        },
        { new: true }
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found."
        });
    }

    return res.status(200).json({
        success: true,
        message: "Profile image uploaded successfully.",
        data: {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage
        }
    });
});


// Get user list (only team members)
export const userList = asyncHandler(async (req, res) => {
    const userLists = await User.find({ role: "Team Member" })
        .select("_id fullname email");

    res.status(200).json({
        success: true,
        data: userLists
    });
});


// Delete team member
export const deleteMember = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const member = await User.findById(id);

    if (!member) {
        return res.status(404).json({
            success: false,
            message: "Team member not found."
        });
    }

    if (member.role !== "Team Member") {
        return res.status(403).json({
            success: false,
            message: "You can only delete team members."
        });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
        success: true,
        message: "Team member deleted successfully."
    });
});
