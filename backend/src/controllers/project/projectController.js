import { success } from "zod";
import Project from "../../models/projectModel.js";
import asyncHandler from 'express-async-handler';

// CREAT project
export const createProject = asyncHandler(async (req, res) => {
    const manager = req.user._id;
    const { name, description, startDate, endDate, status, members } = req.body;
    if (!name || !startDate || !endDate) {
        return res.status(400).json({
            success: false,
            message: "Please provide name, startDate, and endDate",
        })
    }

    const existingProject = await Project.findOne({ name: name.trim(), manager });
    if (existingProject) {
        return res.status(409).json({
            success: false,
            message: "Project already exists"
        })
    }
    const newProject = await Project.create({
        name,
        description,
        startDate,
        endDate,
        status,
        manager,
        members: members || [],
    })
    res.status(201).json({
        success: true,
        message: "Project created successfully",
        project: newProject,
    })
})

// POST project
export const updateProject = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, startDate, endDate, status, members } = req.body;

    const project = await Project.findById(id);

    if (!project) {
        return res.status(404).json({
            success: false,
            message: "Project not found"
        });
    }

    if (name) {
        const existingProject = await Project.findOne({
            name: name.trim(),
            _id: { $ne: id }
        });

        if (existingProject) {
            return res.status(400).json({
                success: false,
                message: "Project name already exists"
            });
        }
    }
    const updatedProject = await Project.findByIdAndUpdate(
        id,
        {
            $set: {
                name,
                description,
                startDate,
                endDate,
                status,
                members
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    res.status(200).json({
        success: true,
        message: "Project updated successfully",
        project: updatedProject
    });
});

// DELETE Project 
export const deleteProject = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const project = await Project.findById(id);

    if (!project) {
        return res.status(404).json({
            success: false,
            message: "Project not found"
        });
    }

    await Project.findByIdAndDelete(id);

    return res.status(200).json({
        success: true,
        message: "Project deleted successfully"
    });
});

// GETLIST project
export const projectList = asyncHandler(async (req, res) => {
    const getList = await Project.find()
        .populate("members", "fullname")
        .populate("manager", "fullname")
    if (!getList) {
        return res.status(400).json({
            success: false,
            message: "Data not found"
        })
    }
    return res.status(200).json({
        success: true,
        message: "Get project list success",
        data: getList,
    })
})