import React, { useEffect, useState } from 'react';
import useTask from '../../hook/useTask';
import { getProjectList } from '../../services/projectService';
import { getProjectMembers } from '../../services/taskService';
import { useAuth } from '../../hook/useAuth';

const initialForm = { title: '', description: '', project: '', assignedTo: [], priority: 'Medium', deadline: '' };
const MyTask = () => {
    const { tasks, loading, error, fetchTasks, addTask, editTask, removeTask } = useTask();
    const { user } = useAuth();
    const isProjectManager = user?.role === 'Project Manager';
    const isTeamMember = user?.role === 'Team Member';

    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [formData, setFormData] = useState(initialForm);

    const [showForm, setShowForm] = useState(false);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [saving, setSaving] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');

    const [currentPage, setCurrentPage] = useState(1);
    const tasksPerPage = 5;

    // Load projects
    useEffect(() => {
        const loadProjects = async () => {
            try {
                const response = await getProjectList();

                const projectData =
                    response.projects ||
                    response.data?.projects ||
                    response.data ||
                    [];
                setProjects(Array.isArray(projectData) ? projectData : []);
            } catch (error) {
                console.error('Failed to load projects:', error);
            }
        };

        if (isProjectManager) {
            loadProjects();
        }
    }, [isProjectManager]);

    // Load project members
    const handleProjectChange = async (projectId) => {
        setFormData({
            ...formData,
            project: projectId,
            assignedTo: []
        });

        setMembers([]);

        if (!projectId) return;

        try {
            setLoadingMembers(true);
            const response = await getProjectMembers(projectId);
            const memberData =
                response.members ||
                response.data?.members ||
                [];
            setMembers(Array.isArray(memberData) ? memberData : []);
        } catch (error) {
            console.error('Failed to load project members:', error);
        } finally {
            setLoadingMembers(false);
        }
    };

    // Handle form input
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    // Handle assigned members
    const handleMemberChange = (memberId) => {
        const isSelected = formData.assignedTo.includes(memberId);
        if (isSelected) {
            setFormData({
                ...formData,
                assignedTo: formData.assignedTo.filter(
                    (id) => id !== memberId
                )
            });
        } else {
            setFormData({
                ...formData,
                assignedTo: [...formData.assignedTo, memberId]
            });
        }
    };

    // Create task
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isProjectManager) return;
        if (
            !formData.title.trim() ||
            !formData.project ||
            formData.assignedTo.length === 0 ||
            !formData.deadline
        ) {
            alert('Please fill in all required fields.');
            return;
        }
        try {
            setSaving(true);
            const success = await addTask(formData);
            if (success) {
                setFormData(initialForm);
                setMembers([]);
                setShowForm(false);
                setCurrentPage(1);
                await fetchTasks();
            }
        } finally {
            setSaving(false);
        }
    };

    // Update task
    const handleTaskUpdate = async (task, field, value) => {
        // Team Member can only update status
        if (isTeamMember && field !== 'status') {
            return;
        }

        // Only Project Manager can update priority
        if (field === 'priority' && !isProjectManager) {
            return;
        }
        try {
            setUpdatingId(task._id);
            let taskData;
            if (isTeamMember) {
                // Send status only
                taskData = {
                    status: value
                };
            } else {
                // Project Manager can update task information
                taskData = {
                    title: task.title,
                    description: task.description || '',
                    project: task.project?._id || task.project,
                    assignedTo: Array.isArray(task.assignedTo)
                        ? task.assignedTo.map((member) =>
                            typeof member === 'object'
                                ? member._id
                                : member
                        )
                        : [],
                    priority: task.priority,
                    status: task.status,
                    deadline: task.deadline
                        ? new Date(task.deadline).toISOString().split('T')[0]
                        : ''
                };
                taskData[field] = value;
            }
            await editTask(task._id, taskData);
        } catch (error) {
            console.error('Failed to update task:', error);
        } finally {
            setUpdatingId(null);
        }
    };

    const canUpdateTaskStatus = isProjectManager || isTeamMember;

    // Delete task
    const handleDelete = async (id) => {
        if (!isProjectManager) return;
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this task?'
        );
        if (!confirmDelete) return;
        try {
            setDeletingId(id);
            await removeTask(id);
        } finally {
            setDeletingId(null);
        }
    };

    // Filter tasks
    const filteredTasks = tasks.filter((task) => {
        const search = searchTerm.toLowerCase().trim();
        const taskTitle = task.title?.toLowerCase() || '';
        const description = task.description?.toLowerCase() || '';
        const projectName = task.project?.name?.toLowerCase() || '';
        const assignedNames = Array.isArray(task.assignedTo)
            ? task.assignedTo.map((member) =>
                typeof member === 'object'
                    ? member.fullname?.toLowerCase() || ''
                    : ''
            ).join(' ')
            : '';
        const matchesSearch =
            taskTitle.includes(search) ||
            description.includes(search) ||
            projectName.includes(search) ||
            assignedNames.includes(search);
        const matchesPriority =
            priorityFilter === 'All' ||
            task.priority === priorityFilter;
        const matchesStatus =
            statusFilter === 'All' ||
            task.status === statusFilter;
        return matchesSearch && matchesPriority && matchesStatus;
    });

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, priorityFilter, statusFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredTasks.length / tasksPerPage);
    const startIndex = (currentPage - 1) * tasksPerPage;
    const endIndex = startIndex + tasksPerPage;
    const currentTasks = filteredTasks.slice(startIndex, endIndex);
    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    // Clear filters
    const handleClearFilters = () => {
        setSearchTerm('');
        setPriorityFilter('All');
        setStatusFilter('All');
        setCurrentPage(1);
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Completed':
                return 'bg-green-100 text-green-700';
            case 'In Progress':
                return 'bg-blue-100 text-blue-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getPriorityStyle = (priority) => {
        switch (priority) {
            case 'High':
                return 'bg-red-100 text-red-700';
            case 'Medium':
                return 'bg-yellow-100 text-yellow-700';
            default:
                return 'bg-green-100 text-green-700';
        }
    };
    return (
        <div className="space-y-6 p-4 md:p-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Task Management
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage and track your project tasks.
                    </p>
                </div>
                {isProjectManager && (
                    <button
                        type="button"
                        onClick={() => setShowForm(!showForm)}
                        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700" >
                        {showForm ? 'Close Form' : '+ Create Task'}
                    </button>
                )}
            </div>

            {/* Search and Filters */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Search Tasks
                        </label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search title, description, project or member..."
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Priority
                        </label>
                        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500">
                            <option value="All">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700"> Status </label>
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500">
                            <option value="All">All Status</option>
                            <option value="To Do">To Do</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
                    <p className="text-sm text-gray-500">
                        Showing{' '}
                        <span className="font-semibold text-gray-800">
                            {filteredTasks.length}
                        </span>
                        {' of '}
                        <span className="font-semibold text-gray-800">
                            {tasks.length}
                        </span>
                        {' tasks'}
                    </p>
                    <button
                        type="button" onClick={handleClearFilters} className="text-sm font-medium text-indigo-600 hover:text-indigo-800" >  Clear Filters </button>
                </div>
            </div>

            {/* Create Task Form */}
            {showForm && isProjectManager && (
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-5 text-lg font-semibold text-gray-800">
                        Create New Task
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700"> Task Title </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter task title"
                                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500" />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Enter task description"
                                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Project
                                </label>

                                <select value={formData.project} onChange={(e) => handleProjectChange(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500">
                                    <option value="">Select Project</option>
                                    {projects.map((project) => (
                                        <option
                                            key={project._id}
                                            value={project._id} >
                                            {project.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Deadline
                                </label>
                                <input
                                    type="date"
                                    name="deadline"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Assign Members
                            </label>

                            {!formData.project ? (
                                <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                                    Please select a project first.
                                </p>
                            ) : loadingMembers ? (
                                <p className="text-sm text-gray-500">
                                    Loading members...
                                </p>
                            ) : members.length === 0 ? (
                                <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                                    No members found in this project.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-2 rounded-lg border border-gray-200 p-3 sm:grid-cols-2">
                                    {members.map((member) => (
                                        <label
                                            key={member._id}
                                            className="flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-gray-50"
                                        >
                                            <input type="checkbox" checked={formData.assignedTo.includes(member._id)} onChange={() => handleMemberChange(member._id)} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
                                            <span className="text-sm text-gray-700">
                                                {member.fullname}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Priority
                            </label>

                            <select
                                name="priority" value={formData.priority} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setFormData(initialForm);
                                    setMembers([]);
                                }}
                                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50" > Cancel </button>
                            <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                                {saving ? 'Creating...' : 'Create Task'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Task Table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        Task List
                    </h2>
                </div>

                {loading && tasks.length === 0 ? (
                    <div className="p-8 text-center text-sm text-gray-500">
                        Loading tasks...
                    </div>
                ) : filteredTasks.length === 0 ? (
                    <div className="p-8 text-center">
                        <p className="font-medium text-gray-700">
                            No tasks found
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1000px] text-left text-sm">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4">Task</th>
                                        <th className="px-5 py-4">Project</th>
                                        <th className="px-5 py-4">Assigned To</th>
                                        <th className="px-5 py-4">Priority</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Deadline</th>
                                        <th className="px-5 py-4 text-center">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {currentTasks.map((task) => (
                                        <tr
                                            key={task._id}
                                            className="transition hover:bg-gray-50" >
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-gray-800">
                                                    {task.title}
                                                </p>
                                                <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                                                    {task.description || 'No description'}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {task.project?.name || 'N/A'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {task.assignedTo?.length > 0 ? (
                                                        task.assignedTo.map((member, index) => {
                                                            const userId =
                                                                typeof member === 'object'
                                                                    ? member._id
                                                                    : member;

                                                            const fullname =
                                                                typeof member === 'object'
                                                                    ? member.fullname
                                                                    : 'Unknown';

                                                            return (
                                                                <span
                                                                    key={userId || `${task._id}-member-${index}`}
                                                                    className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                                                >
                                                                    {fullname || 'Unknown'}
                                                                </span>
                                                            );
                                                        })
                                                    ) : (
                                                        <span className="text-gray-400">
                                                            N/A
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Priority */}
                                            <td className="px-5 py-4">
                                                {isProjectManager ? (
                                                    <select
                                                        value={task.priority || 'Medium'}
                                                        disabled={updatingId === task._id}
                                                        onChange={(e) =>
                                                            handleTaskUpdate(
                                                                task,
                                                                'priority',
                                                                e.target.value
                                                            )
                                                        }
                                                        className={`rounded-lg border-0 px-3 py-2 text-xs font-medium outline-none ${getPriorityStyle(task.priority)}`} >
                                                        <option value="Low">Low</option>
                                                        <option value="Medium">Medium</option>
                                                        <option value="High">High</option>
                                                    </select>
                                                ) : (
                                                    <span className={`rounded-lg px-3 py-2 text-xs font-medium ${getPriorityStyle(task.priority)}`}>
                                                        {task.priority || 'Medium'}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Status */}
                                            <td className="px-5 py-4">
                                                {canUpdateTaskStatus ? (
                                                    <select
                                                        value={task.status || 'To Do'}
                                                        disabled={updatingId === task._id}
                                                        onChange={(e) =>
                                                            handleTaskUpdate(
                                                                task,
                                                                'status',
                                                                e.target.value
                                                            )
                                                        }
                                                        className={`rounded-lg border-0 px-3 py-2 text-xs font-medium outline-none ${getStatusStyle(task.status)}`}>
                                                        <option value="To Do">To Do</option>
                                                        <option value="In Progress">In Progress</option>
                                                        <option value="Completed">Completed</option>
                                                    </select>
                                                ) : (
                                                    <span className={`rounded-lg px-3 py-2 text-xs font-medium ${getStatusStyle(task.status)}`}>
                                                        {task.status || 'To Do'}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {task.deadline
                                                    ? new Date(task.deadline).toLocaleDateString()
                                                    : 'N/A'}
                                            </td>

                                            {/* Action */}
                                            <td className="px-5 py-4 text-center">
                                                {isProjectManager && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(task._id)}
                                                        disabled={deletingId === task._id}
                                                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50">
                                                        {deletingId === task._id
                                                            ? 'Deleting...'
                                                            : 'Delete'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">

                            <p className="text-sm text-gray-500">
                                Showing{' '}
                                <span className="font-medium text-gray-800">
                                    {filteredTasks.length === 0 ? 0 : startIndex + 1}
                                </span>
                                {' - '}
                                <span className="font-medium text-gray-800">
                                    {Math.min(endIndex, filteredTasks.length)}
                                </span>
                                {' of '}
                                <span className="font-medium text-gray-800">
                                    {filteredTasks.length}
                                </span>
                                {' tasks'}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handlePrevious}
                                    disabled={currentPage === 1}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"> Previous </button>
                                <span className="px-3 text-sm font-medium text-gray-700">
                                    {currentPage} / {Math.max(totalPages, 1)}
                                </span>
                                <button type="button" onClick={handleNext} disabled={currentPage >= totalPages} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40" > Next </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default MyTask;