
import Task from '../../models/taskModel.js';
import Project from '../../models/projectModel.js';
import User from '../../models/userModel.js';
import asyncHandler from 'express-async-handler';

// create task
export const createTask = asyncHandler(async (req, res) => {
    const { title, description, project, assignedTo, priority, deadline } = req.body;

    if (!title || !project || !Array.isArray(assignedTo) || assignedTo.length === 0 || !deadline) {
        return res.status(400).json({
            success: false,
            message: 'Please provide all required fields.'
        });
    }

    const projectData = await Project.findById(project);
    if (!projectData) {
        return res.status(404).json({
            success: false,
            message: 'Project not found.'
        });
    }

    const uniqueMembers = [...new Set(assignedTo.map(id => id.toString()))];

    if (uniqueMembers.length !== assignedTo.length) {
        return res.status(400).json({
            success: false,
            message: 'Duplicate members are not allowed.'
        });
    }

    const existingTask = await Task.findOne({
        title: title.trim(),
        project: project,
        assignedTo: { $all: uniqueMembers, $size: uniqueMembers.length }
    });
    if (existingTask) {
        return res.status(409).json({
            success: false,
            message: 'A task with this title and assigned members already exists in this project.'
        });
    }

    const users = await User.find({ _id: { $in: uniqueMembers } });
    if (users.length !== uniqueMembers.length) {
        return res.status(400).json({
            success: false,
            message: 'One or more assigned users do not exist.'
        });
    }

    const projectMemberIds = projectData.members.map(m => m.toString());
    const isValidMembers = uniqueMembers.every(id => projectMemberIds.includes(id));
    if (!isValidMembers) {
        return res.status(400).json({
            success: false,
            message: 'Some users are not members of this project.'
        });
    }

    const taskDeadline = new Date(deadline);
    if (Number.isNaN(taskDeadline.getTime())) {
        return res.status(400).json({
            success: false,
            message: 'Invalid deadline.'
        });
    }
    if (taskDeadline > projectData.endDate) {
        return res.status(400).json({
            success: false,
            message: 'Task deadline cannot exceed project end date.'
        });
    }

    const task = await Task.create({
        title: title.trim(),
        description,
        project,
        assignedTo: uniqueMembers,
        priority,
        deadline: taskDeadline
    });

    return res.status(201).json({
        success: true,
        message: 'Task created successfully.',
        data: task
    });
});

// update task

export const updateTask = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, description, project, assignedTo, priority, status, deadline } = req.body;

    const task = await Task.findById(id);

    if (!task) {
        return res.status(404).json({
            success: false,
            message: "Task not found."
        });
    }

    // Team Member can update status only
    if (req.user.role === "Team Member") {

        const isAssigned = task.assignedTo.some(
            member => member.toString() === req.user._id.toString()
        );

        if (!isAssigned) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to this task."
            });
        }

        const fields = Object.keys(req.body);

        if (fields.length !== 1 || fields[0] !== "status" || !status) {
            return res.status(403).json({
                success: false,
                message: "Team Members can only update task status."
            });
        }

        task.status = status;
        await task.save();

        return res.status(200).json({
            success: true,
            message: "Task status updated successfully.",
            task
        });
    }

    // Only Project Manager can update other task information
    if (req.user.role !== "Project Manager") {
        return res.status(403).json({
            success: false,
            message: "You are not allowed to update this task."
        });
    }

    const projectData = await Project.findById(project || task.project);

    if (!projectData) {
        return res.status(404).json({
            success: false,
            message: "Project not found."
        });
    }

    const members = assignedTo || task.assignedTo;

    if (!Array.isArray(members) || members.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Please assign at least one member."
        });
    }

    const users = await User.find({
        _id: { $in: members }
    });

    if (users.length !== members.length) {
        return res.status(400).json({
            success: false,
            message: "One or more assigned users do not exist."
        });
    }

    const isValidMembers = members.every(member =>
        projectData.members.some(
            id => id.toString() === member.toString()
        )
    );

    if (!isValidMembers) {
        return res.status(400).json({
            success: false,
            message: "Some users are not members of this project."
        });
    }

    const updatedDeadline = deadline
        ? new Date(deadline)
        : task.deadline;

    if (
        updatedDeadline < projectData.startDate ||
        updatedDeadline > projectData.endDate
    ) {
        return res.status(400).json({
            success: false,
            message: "Task deadline must be within project dates."
        });
    }

    const updateData = {
        title,
        description,
        project: project || task.project,
        assignedTo: members,
        priority,
        status,
        deadline: updatedDeadline
    };

    Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
            delete updateData[key];
        }
    });

    const updatedTask = await Task.findByIdAndUpdate(
        id,
        { $set: updateData },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    return res.status(200).json({
        success: true,
        message: "Task updated successfully.",
        task: updatedTask
    });
});

// delete task
export const deleteTask = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const deleteTasks = await Task.findById(id);
    if (!deleteTasks) {
        return res.status(404).json({
            success: false,
            message: 'Task not found.'
        });
    }
    await Task.findByIdAndDelete(id);
    return res.status(200).json({
        success: true,
        message: 'Task has been deleted successfully.'
    });
});

// Get task List
export const taskList = asyncHandler(async (req, res) => {
    const taskLists = await Task.find()
        .populate({
            path: 'project',
            select: 'name'
        })
        .populate({
            path: 'assignedTo',
            select: 'fullname'
        });

    return res.status(200).json({
        success: true,
        message: 'Task list retrieved successfully.',
        total: taskLists.length,
        tasks: taskLists
    }); 
});

// Get project member
export const getProjectMembers = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const project = await Project.findById(projectId)
        .populate({
            path: 'members',
            select: 'fullname email'
        });

    if (!project) {
        return res.status(404).json({
            success: false,
            message: 'Project not found.'
        });
    }

    return res.status(200).json({
        success: true,
        message: 'Project members retrieved successfully.',
        total: project.members.length,
        members: project.members
    });
});