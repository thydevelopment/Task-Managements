
import React, { useEffect, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Users
} from "lucide-react";

import {
    getTeamMembers,
    register,
    updateMember,
    deleteMember
} from "../../services/authService";

const Teampage = () => {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [saving, setSaving] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const membersPerPage = 10;

    const [formData, setFormData] = useState({
        fullname: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    // GET TEAM MEMBERS
    const fetchMembers = async () => {
        try {
            setLoading(true);

            const response = await getTeamMembers();

            const memberList =
                response.data?.users ||
                response.data?.members ||
                response.users ||
                response.members ||
                response.data ||
                [];

            setMembers(Array.isArray(memberList) ? memberList : []);
        } catch (error) {
            console.log(error);

            setError(
                error.response?.data?.message ||
                "Failed to load team members."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, []);

    // OPEN ADD MODAL
    const handleAdd = () => {
        setEditId(null);

        setFormData({
            fullname: "",
            email: "",
            password: ""
        });

        setError("");
        setShowModal(true);
    };

    // OPEN EDIT MODAL
    const handleEdit = (member) => {
        setEditId(member._id);

        setFormData({
            fullname: member.fullname || "",
            email: member.email || "",
            password: ""
        });

        setError("");
        setShowModal(true);
    };

    // INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // CLOSE MODAL
    const handleClose = () => {
        setShowModal(false);
        setEditId(null);
        setError("");

        setFormData({
            fullname: "",
            email: "",
            password: ""
        });
    };

    // ADD / UPDATE MEMBER
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setSaving(true);

            if (!formData.fullname.trim() || !formData.email.trim()) {
                setError("Please fill in all required fields.");
                return;
            }

            if (!editId && !formData.password.trim()) {
                setError("Please enter a password.");
                return;
            }

            if (editId) {
                // UPDATE MEMBER
                const updateData = {
                    fullname: formData.fullname.trim(),
                    email: formData.email.trim()
                };

                await updateMember(editId, updateData);
            } else {
                // ADD MEMBER
                await register({
                    fullname: formData.fullname.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                    role: "Team Member"
                });
            }

            handleClose();
            await fetchMembers();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE MEMBER
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this member?"
        );

        if (!confirmDelete) return;

        try {
            await deleteMember(id);

            setMembers((prev) =>
                prev.filter((member) => member._id !== id)
            );

            const remainingMembers = filteredMembers.length - 1;
            const lastPage = Math.max(
                1,
                Math.ceil(remainingMembers / membersPerPage)
            );

            if (currentPage > lastPage) {
                setCurrentPage(lastPage);
            }

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to delete member."
            );
        }
    };

    // SEARCH
    const filteredMembers = members.filter((member) => {
        const fullname = member.fullname || "";
        const email = member.email || "";

        return (
            fullname.toLowerCase().includes(search.toLowerCase()) ||
            email.toLowerCase().includes(search.toLowerCase())
        );
    });

    // PAGINATION
    const totalPages = Math.ceil(
        filteredMembers.length / membersPerPage
    );

    const startIndex = (currentPage - 1) * membersPerPage;

    const currentMembers = filteredMembers.slice(
        startIndex,
        startIndex + membersPerPage
    );

    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage((prev) => prev - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage((prev) => prev + 1);
        }
    };

    // RESET PAGE WHEN SEARCH
    useEffect(() => {
        setCurrentPage(1);
    }, [search]);

    // AVATAR COLORS
    const avatarColors = [
        "bg-purple-100 text-purple-600",
        "bg-blue-100 text-blue-600",
        "bg-pink-100 text-pink-600",
        "bg-orange-100 text-orange-600",
        "bg-green-100 text-green-600",
        "bg-indigo-100 text-indigo-600"
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-5 md:p-7">

            {/* HEADER */}
            <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Team Members
                    </h1>

                    <p className="mt-1 text-gray-500">
                        Manage your workspace team.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white transition hover:bg-indigo-700"
                >
                    <Plus size={20} />
                    Add Member
                </button>
            </div>

            {/* SEARCH */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div className="relative w-full sm:max-w-sm">
                    <Search
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Search team members..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>

                <p className="text-sm text-gray-500">
                    Total Members:{" "}
                    <span className="font-semibold text-gray-800">
                        {filteredMembers.length}
                    </span>
                </p>
            </div>

            {/* MEMBER CARDS */}
            {loading ? (
                <div className="py-16 text-center text-gray-500">
                    Loading team members...
                </div>
            ) : currentMembers.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center shadow-sm">
                    <Users
                        size={45}
                        className="mx-auto mb-3 text-gray-300"
                    />

                    <h3 className="text-lg font-semibold text-gray-700">
                        No team members found
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                        Add a new member or try another search.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

                    {currentMembers.map((member, index) => (
                        <div
                            key={member._id}
                            className="group relative rounded-2xl bg-white px-6 py-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >

                            {/* ACTION BUTTONS */}
                            <div className="absolute right-4 top-4 flex gap-2 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">

                                <button
                                    type="button"
                                    onClick={() => handleEdit(member)}
                                    title="Edit member"
                                    className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                                >
                                    <Pencil size={17} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(member._id)}
                                    title="Delete member"
                                    className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>

                            {/* AVATAR */}
                            <div
                                className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold ${avatarColors[index % avatarColors.length]
                                    }`}
                            >
                                {(member.fullname || "U")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            {/* NAME */}
                            <h3 className="mt-5 text-xl font-bold text-gray-900">
                                {member.fullname || "Unknown"}
                            </h3>

                            {/* ROLE */}
                            <p className="mt-2 text-gray-500">
                                {member.role || "Team Member"}
                            </p>

                            {/* EMAIL */}
                            <p className="mt-1 break-all text-sm text-gray-400">
                                {member.email || "No email"}
                            </p>

                            {/* STATUS */}
                            <div className="mt-5">
                                <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-600">
                                    Active
                                </span>
                            </div>
                        </div>
                    ))}

                </div>
            )}

            {/* PAGINATION */}
            {!loading && filteredMembers.length > 0 && (
                <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">

                    <p className="text-sm text-gray-500">
                        Showing {startIndex + 1} -{" "}
                        {Math.min(
                            startIndex + membersPerPage,
                            filteredMembers.length
                        )}{" "}
                        of {filteredMembers.length} members
                    </p>

                    <div className="flex items-center gap-3">

                        <button
                            onClick={handlePrevious}
                            disabled={currentPage === 1}
                            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span className="text-sm font-medium text-gray-700">
                            {currentPage} / {totalPages}
                        </span>

                        <button
                            onClick={handleNext}
                            disabled={currentPage === totalPages}
                            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>

                    </div>
                </div>
            )}

            {/* ADD / EDIT MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                        {/* MODAL HEADER */}
                        <div className="mb-6 flex items-center justify-between">

                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    {editId ? "Update Member" : "Add Member"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    {editId
                                        ? "Update team member information."
                                        : "Add a new member to your team."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {/* FORM */}
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* FULL NAME */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="fullname"
                                    value={formData.fullname}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                    required
                                />
                            </div>

                            {/* EMAIL - SHOW IN ADD AND UPDATE */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter email address"
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                    required
                                />
                            </div>

                            {/* PASSWORD - ADD ONLY */}
                            {!editId && (
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Password
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Enter password"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                        required
                                    />
                                </div>
                            )}

                            {/* ROLE */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Role
                                </label>

                                <input
                                    type="text"
                                    value="Team Member"
                                    disabled
                                    className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 outline-none"
                                />
                            </div>

                            {/* ERROR */}
                            {error && (
                                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                                    {error}
                                </p>
                            )}

                            {/* BUTTONS */}
                            <div className="flex justify-end gap-3 pt-3">

                                <button
                                    type="button"
                                    onClick={handleClose}
                                    disabled={saving}
                                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editId
                                            ? "Save Changes"
                                            : "Add Member"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Teampage;
