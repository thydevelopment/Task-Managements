import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hook/useAuth";
import Loading from "../ui/Loadingpage";
import api from "../../api/axios";

const Profilepage = () => {
    const { user, loading, checkAuth } = useAuth();

    const [showLoading, setShowLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const [uploading, setUploading] = useState(false);

    const fileInputRef = useRef(null);

    useEffect(() => {
        const timer = setTimeout(() => setShowLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    const handleImageChange = async (e) => {
        const input = e.target;
        const file = input.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            input.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Image size must be less than 2MB.");
            input.value = "";
            return;
        }

        const formData = new FormData();
        formData.append("profileImage", file);

        try {
            setUploading(true);

            const { data } = await api.post("/user/profile", formData);

            if (!data.success) {
                throw new Error(data.message || "Image upload failed.");
            }

            setImageError(false);
            await checkAuth();
            alert("Profile image updated successfully!");
        } catch (error) {
            alert(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong."
            );
        } finally {
            setUploading(false);
            input.value = "";
        }
    };

    if (loading || showLoading) {
        return <Loading />;
    }

    if (!user) {
        return (
            <div className="max-w-4xl mx-auto mt-10 p-6 text-center">
                <h2 className="text-xl font-bold text-slate-700">
                    Please login to view your profile.
                </h2>
            </div>
        );
    }

    const imageUrl = user.profileImage || "";

    const details = [
        { label: "Fullname", value: user.fullname, color: "text-white" },
        { label: "Email", value: user.email, color: "text-cyan-200 break-all" },
        { label: "Role", value: user.role, color: "text-teal-300" },
    ];

    return (
        <div className="max-w-4xl mx-auto mt-10 rounded-2xl bg-gradient-to-br from-slate-500 via-cyan-600 to-slate-500 p-6 text-white shadow-xl border border-cyan-800/40">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageChange}
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            disabled={uploading}
                            className="relative h-16 w-16 rounded-xl overflow-hidden bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center text-slate-950 font-bold text-xl shadow-md shadow-cyan-500/20 cursor-pointer disabled:cursor-not-allowed"
                            title="Change profile image"
                        >
                            {imageUrl && !imageError ? (
                                <img
                                    src={imageUrl}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                user.fullname?.charAt(0).toUpperCase() || "U"
                            )}

                            {uploading ? (
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                    <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : (
                                <div className="absolute bottom-0 right-0 left-0 bg-black/60 py-1 flex justify-center">
                                    <span className="text-white text-xs">📷</span>
                                </div>
                            )}
                        </button>

                        <p className="text-[10px] text-cyan-200 mt-1 text-center">
                            {uploading ? "Uploading..." : "Change photo"}
                        </p>
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-white">
                            My Profile
                        </h1>
                        <p className="text-xs text-cyan-300/80">Account Details</p>
                    </div>
                </div>

                <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                    {user.role}
                </span>
            </div>

            <div className="space-y-3 text-sm">
                {details.map(({ label, value, color }) => (
                    <div
                        key={label}
                        className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 border border-white/10 hover:bg-white/10 transition"
                    >
                        <span className="text-slate-400 font-medium">{label}</span>
                        <span className={`font-semibold ${color}`}>{value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Profilepage;