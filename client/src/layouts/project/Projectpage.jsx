
import React, { useEffect, useState } from 'react';
import useProject from '../../hook/useProject';
import { useAuth } from '../../hook/useAuth';
import Loading from '../../components/ui/Loadingpage';
import { getTeamMembers } from '../../services/authService';

import {
    FolderKanban,
    CalendarDays,
    Pencil,
    Trash2,
    PlusSquare,
    Eye,
    X
} from 'lucide-react';

const Projectpage = () => {
    const {
        project,
        loading,
        addProject,
        editProject,
        removeProject
    } = useProject();

    const { user } = useAuth();

    const [members, setMembers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [viewProject, setViewProject] = useState(null);
    const [editId, setEditId] = useState(null);
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [error, setError] = useState('');
    const isProjectManager = user?.role === "Project Manager";
    const isTeamMember = user?.role === "Team Member";
    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const projectsPerPage = 6;

    const [form, setForm] = useState({
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'Planning',
        members: []
    });

    // Get team members from backend
    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await getTeamMembers();

                const data = Array.isArray(res)
                    ? res
                    : res?.data || res?.users || [];

                setMembers(
                    data.filter((member) => member._id !== user?._id)
                );
            } catch (err) {
                console.log(err);
            }
        };

        if (user?._id) {
            fetchMembers();
        }
    }, [user?._id]);

    // Handle input change
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });
    };

    // Handle member selection
    const handleMemberChange = (e) => {
        const selected = Array.from(
            e.target.selectedOptions,
            (option) => option.value
        );

        setForm({
            ...form,
            members: selected
        });
    };

    // Open create form
    const openCreateForm = () => {
        setForm({
            name: '',
            description: '',
            startDate: '',
            endDate: '',
            status: 'Planning',
            members: []
        });

        setEditId(null);
        setError('');
        setShowForm(true);
    };

    // Open edit form
    const openEditForm = (item) => {
        setForm({
            name: item.name || '',
            description: item.description || '',
            startDate: item.startDate?.slice(0, 10) || '',
            endDate: item.endDate?.slice(0, 10) || '',
            status: item.status || 'Planning',
            members: item.members?.map((member) =>
                typeof member === 'object' ? member._id : member
            ) || []
        });
        if (!isProjectManager) return;
        setEditId(item._id);
        setError('');
        setShowForm(true);
    };

    // Create or update project
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isProjectManager) return;
        if (form.endDate < form.startDate) {
            setError('End date must be after start date.');
            return;
        }

        try {
            setLoadingSubmit(true);
            setError('');

            if (editId) {
                await editProject(editId, form);
            } else {
                await addProject({
                    ...form,
                    manager: user._id
                });

                setCurrentPage(1);
            }

            setShowForm(false);
            setEditId(null);

        } catch (err) {
            setError(
                err.response?.data?.message || 'Something went wrong.'
            );
        } finally {
            setLoadingSubmit(false);
        }
    };

    // Delete project
    const handleDelete = async (id) => {
        if (!isProjectManager) return;
        if (!window.confirm('Are you sure you want to delete this project?')) {
            return;
        }

        try {
            await removeProject(id);
            setCurrentPage(1);
        } catch (err) {
            alert(err.response?.data?.message || 'Delete failed.');
        }
    };

    if (loading) {
        return <Loading />;
    }

    const projects = Array.isArray(project) ? project : [];

    // Pagination logic
    const totalPages = Math.ceil(projects.length / projectsPerPage);

    const startIndex = (currentPage - 1) * projectsPerPage;
    const endIndex = startIndex + projectsPerPage;

    const currentProjects = projects.slice(startIndex, endIndex);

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

    return (
        <div className="min-h-screen bg-gray-50 p-6">

            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        My Projects
                    </h1>
                    <p className="text-sm text-gray-500">
                        Manage your projects
                    </p>
                </div>
            {isProjectManager && (
                <button
                    onClick={openCreateForm}
                    className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-3 text-white hover:bg-blue-600"
                >
                    <PlusSquare size={20} />
                    Add New
                </button>
            )}
            </div>

            {/* Summary */}
            <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">

                <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total Projects</p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {projects.length}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Planning</p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {projects.filter(p => p.status === 'Planning').length}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">In Progress</p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {projects.filter(p => p.status === 'In Progress').length}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Completed</p>
                    <h2 className="mt-2 text-2xl font-bold">
                        {projects.filter(p => p.status === 'Completed').length}
                    </h2>
                </div>

            </div>

            {/* Project List */}
            {projects.length === 0 ? (
                <div className="rounded-xl bg-white p-10 text-center">
                    <FolderKanban
                        className="mx-auto mb-3 text-gray-400"
                        size={40}
                    />
                    <p className="text-gray-500">No projects found.</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                        {currentProjects.map((item) => (
                            <div
                                key={item._id}
                                className="rounded-xl bg-white p-5 shadow-sm"
                            >

                                <div className="mb-4 flex items-center justify-between">
                                    <FolderKanban
                                        className="text-blue-500"
                                        size={25}
                                    />

                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-600">
                                        {item.status}
                                    </span>
                                </div>

                                <h2 className="font-semibold text-gray-800">
                                    {item.name}
                                </h2>

                                <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                                    {item.description}
                                </p>

                                <div className="mt-4 space-y-2 border-t pt-3 text-sm text-gray-500">
                                    <p className="flex items-center gap-2">
                                        <CalendarDays size={16} />
                                        Start: {item.startDate?.slice(0, 10)}
                                    </p>

                                    <p className="flex items-center gap-2">
                                        <CalendarDays size={16} />
                                        End: {item.endDate?.slice(0, 10)}
                                    </p>

                                    <p>
                                        Team Members: {item.members?.length || 0}
                                    </p>
                                </div>
                                {/* Actions */}
                                <div className="mt-5 flex justify-end gap-2 border-t pt-4">
                                    {isProjectManager && (
                                    <button
                                        onClick={() => setViewProject(item)}
                                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                                        title="View"
                                    >
                                        <Eye size={18} />
                                    </button>
                                    )}
                                    {isProjectManager && (
                                    <button
                                        onClick={() => openEditForm(item)}
                                        className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"
                                        title="Edit"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                    )}
                                    {isProjectManager && (
                                    <button
                                        onClick={() => handleDelete(item._id)}
                                        className="rounded-lg bg-red-50 p-2 text-red-500 hover:bg-red-100"
                                        title="Delete"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                    )}
                                </div>

                            </div>
                        ))}

                    </div>

                    {/* Pagination */}
                    <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-xl bg-white px-5 py-4 shadow-sm sm:flex-row">

                        <p className="text-sm text-gray-500">
                            Showing{' '}
                            <span className="font-medium text-gray-800">
                                {startIndex + 1}
                            </span>
                            {' - '}
                            <span className="font-medium text-gray-800">
                                {Math.min(endIndex, projects.length)}
                            </span>
                            {' of '}
                            <span className="font-medium text-gray-800">
                                {projects.length}
                            </span>
                            {' projects'}
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                onClick={handlePrevious}
                                disabled={currentPage === 1}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="px-3 text-sm font-medium text-gray-700">
                                {currentPage} / {totalPages}
                            </span>

                            <button
                                type="button"
                                onClick={handleNext}
                                disabled={currentPage === totalPages}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>

                        </div>
                    </div>
                </>
            )}

            {/* Create / Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">

                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-800">
                                {editId ? 'Edit Project' : 'Create Project'}
                            </h2>

                            <button onClick={() => setShowForm(false)}>
                                <X />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Project Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border p-3 outline-blue-500"
                                    placeholder="Enter project name"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full rounded-lg border p-3 outline-blue-500"
                                    placeholder="Enter description"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Start Date
                                </label>

                                <input
                                    type="date"
                                    name="startDate"
                                    value={form.startDate}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border p-3"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    End Date
                                </label>

                                <input
                                    type="date"
                                    name="endDate"
                                    value={form.endDate}
                                    onChange={handleChange}
                                    min={form.startDate}
                                    className="w-full rounded-lg border p-3"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border p-3"
                                >
                                    <option value="Planning">Planning</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="On Hold">On Hold</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Team Members
                                </label>

                                <select
                                    multiple
                                    value={form.members}
                                    onChange={handleMemberChange}
                                    className="min-h-28 w-full rounded-lg border p-3"
                                >
                                    {members.map((member) => (
                                        <option key={member._id} value={member._id}>
                                            {member.fullname || member.name || member.email}
                                        </option>
                                    ))}
                                </select>

                                <p className="mt-1 text-xs text-gray-500">
                                    Hold Ctrl or Command to select multiple members.
                                </p>
                            </div>

                            {error && (
                                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {error}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-lg border px-5 py-2"
                                    disabled={loadingSubmit}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={loadingSubmit}
                                    className="rounded-lg bg-blue-500 px-5 py-2 text-white hover:bg-blue-600 disabled:opacity-50"
                                >
                                    {loadingSubmit
                                        ? 'Saving...'
                                        : editId
                                            ? 'Update Project'
                                            : 'Create Project'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* View Project Modal */}
            {viewProject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-lg rounded-xl bg-white p-6">

                        <div className="mb-4 flex justify-between">
                            <h2 className="text-xl font-bold">
                                Project Details
                            </h2>

                            <button onClick={() => setViewProject(null)}>
                                <X />
                            </button>
                        </div>

                        <div className="space-y-3 text-sm">

                            <p>
                                <strong>Name:</strong> {viewProject.name}
                            </p>

                            <p>
                                <strong>Description:</strong> {viewProject.description}
                            </p>

                            <p>
                                <strong>Status:</strong> {viewProject.status}
                            </p>

                            <p>
                                <strong>Start Date:</strong> {viewProject.startDate?.slice(0, 10)}
                            </p>

                            <p>
                                <strong>End Date:</strong> {viewProject.endDate?.slice(0, 10)}
                            </p>

                            <div>
                                <strong>Team Members:</strong>

                                {viewProject.members?.length > 0 ? (
                                    <ul className="mt-2 list-inside list-disc">
                                        {viewProject.members.map((member, index) => {
                                            const memberInfo =
                                                typeof member === 'object'
                                                    ? member
                                                    : members.find((m) => m._id === member);

                                            return (
                                                <li key={memberInfo?._id || index}>
                                                    {memberInfo?.fullname ||
                                                        memberInfo?.name ||
                                                        memberInfo?.email ||
                                                        'Team Member'}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                ) : (
                                    <p className="mt-2 text-gray-500">
                                        No members assigned.
                                    </p>
                                )}
                            </div>

                        </div>

                        <button onClick={() => setViewProject(null)} className="mt-6 w-full rounded-lg bg-blue-500 py-2 text-white hover:bg-blue-600" >
                        Close
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
};

export default Projectpage;
