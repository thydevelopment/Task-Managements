import React, { useState } from "react";
import { Outlet, NavLink, Link, useNavigate } from "react-router-dom";
import {
    LayoutGrid,
    FolderKanban,
    CheckSquare,
    Users,
    Layers,
    LogOut,
    CircleUser
} from "lucide-react";

import { useAuth } from "../../hook/useAuth";

const Mainpage = () => {
    const [open, setOpen] = useState(true);
    const navigate = useNavigate();

    const { user, loading, logout } = useAuth();

    const featureItem = [
        { name: "Dashboard", path: "/", icon: <LayoutGrid size={18} />, roles: ["Project Manager", "Team Member"] },
        { name: "Projects", path: "/project", icon: <FolderKanban size={18} />, roles: ["Project Manager"] },
        { name: "My Tasks", path: "/mytask", icon: <CheckSquare size={18} />, roles: ["Project Manager", "Team Member"] },
        { name: "Team Members", path: "/Teampage", icon: <Users size={18} />, roles: ["Project Manager"] },
        { name: "Profile", path: "/profile", icon: <CircleUser size={18} />, roles: ["Project Manager", "Team Member"] },
    ];

    // Show menu based on user role
    const menuItems = featureItem.filter((item) =>
        item.roles.includes(user?.role)
    );

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/sign-in", { replace: true });
        } catch (error) {
            console.log("Logout error:", error.response?.data || error);
        }
    };

    return (
        <div className="flex h-screen bg-slate-100 overflow-hidden">

            {/* Sidebar */}
            <aside
                className={`bg-slate-800 flex flex-col transition-all duration-300 ${
                    open ? "w-64" : "w-20"
                }`}
            >
                <div
                    className={`h-20 flex items-center justify-between ${
                        open ? "px-4" : "justify-center px-2"
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="p-2 rounded-lg text-gray-600"
                        aria-label="Toggle sidebar"
                    >
                        <div className={`flex items-center min-w-0 ${open ? "gap-3" : ""}`}>
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white flex-shrink-0">
                                <Layers size={20} />
                            </div>

                            {open && (
                                <div className="leading-tight min-w-0">
                                    <h1 className="font-bold text-lg text-white truncate">
                                        ProjectFlow
                                    </h1>
                                    <p className="text-xs text-gray-400 truncate">
                                        Management System
                                    </p>
                                </div>
                            )}
                        </div>
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {!loading && menuItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/"}
                            className={({ isActive }) =>
                                `flex items-center ${
                                    open ? "gap-3 px-3" : "justify-center px-2"
                                } py-3.5 rounded-xl text-sm transition ${
                                    isActive
                                        ? "bg-indigo-50 text-indigo-600 font-bold"
                                        : "text-slate-300 font-medium hover:bg-gray-50 hover:text-slate-600"
                                }`
                            }
                        >
                            {item.icon}
                            {open && <span>{item.name}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* Logout */}
                <div className="px-3 py-4 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className={`w-full flex items-center ${
                            open ? "gap-3 px-3" : "justify-center px-2"
                        } py-3.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition`}
                    >
                        <LogOut size={18} />
                        {open && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">

                {/* Header */}
                <header className="sticky top-0 z-50 h-16 bg-slate-800 border-b border-cyan-200/40 flex items-center justify-between px-4 md:px-6">
                    <div>
                        <h2 className="text-lg font-bold text-slate-300 hidden md:block">
                            Welcome back, {user?.fullname || "User"} 👋
                        </h2>
                        <p className="text-xs text-gray-400">
                            {user?.role}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {!loading && user && (
                            <Link
                                to="/profile"
                                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-300 border border-indigo-200 rounded-lg hover:bg-slate-700 transition"
                            >
                                <CircleUser size={18} />
                                <span>Profile</span>
                            </Link>
                        )}
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-2 overflow-y-auto bg-slate-200">
                    <Outlet />
                </main>

            </div>
        </div>
    );
};

export default Mainpage;