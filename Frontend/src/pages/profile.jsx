
import { useEffect, useState } from "react";

import {
    UserRound,
    Mail,
    Phone,
    Shield,
    ShieldCheck,
    ShieldAlert,
    Pencil,
    Save,
    X,
    LoaderCircle,
    CircleCheck,
    AlertCircle,
    LockKeyhole
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

const Profile = () => {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const [fetchError, setFetchError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        username: "",
        phone: ""
    });

    // Fetch customer profile
    const fetchProfile = async () => {

        try {
            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/auth/getMe",
                getConfig()
            );

            const userData = response.data.user;

            if (!userData) {
                throw new Error("Profile information unavailable.");
            }

            setUser(userData);

            setFormData({
                username: userData.username || "",
                phone: String(userData.phone ?? "")
            });

        } catch (err) {

            console.error("Error fetching profile:", err);

            setFetchError(
                err.response?.data?.message ||
                "Unable to fetch your profile."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // Automatically dismiss success message
    useEffect(() => {

        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [success]);

    // Enable edit mode
    const handleEdit = () => {

        setFormData({
            username: user?.username || "",
            phone: String(user?.phone ?? "")
        });

        setError("");
        setSuccess("");
        setIsEditing(true);
    };

    // Cancel editing
    const handleCancel = () => {

        setFormData({
            username: user?.username || "",
            phone: String(user?.phone ?? "")
        });

        setIsEditing(false);
        setError("");
    };

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: name === "phone"
                ? value.replace(/\D/g, "").slice(0, 10)
                : value
        }));

        setError("");
    };

    // Check whether information has changed
    const hasChanges =
        formData.username.trim() !== (user?.username || "") ||
        formData.phone !== String(user?.phone ?? "");

    // Update profile
    const handleUpdateProfile = async (e) => {

        e.preventDefault();

        if (saving || !isEditing || !hasChanges) return;

        setError("");
        setSuccess("");

        const username = formData.username.trim();
        const phone = formData.phone.trim();

        if (username.length < 3 || username.length > 50) {

            setError(
                "Username must contain between 3 and 50 characters."
            );

            return;
        }

        if (!/^[1-9]\d{9}$/.test(phone)) {

            setError("Please enter a valid 10-digit phone number.");

            return;
        }

        try {
            setSaving(true);

            const response = await api.put(
                "/auth/updateProfile",
                {
                    username,
                    phone: Number(phone)
                },
                getConfig()
            );

            const updatedUser = response.data.user;

            if (!updatedUser) {
                await fetchProfile();
            } else {

                setUser(prev => ({
                    ...prev,
                    ...updatedUser
                }));

                setFormData({
                    username: updatedUser.username ?? username,
                    phone: String(updatedUser.phone ?? phone)
                });
            }

            setIsEditing(false);

            setSuccess(
                response.data.message ||
                "Profile updated successfully!"
            );

        } catch (err) {

            console.error("Profile update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );

        } finally {
            setSaving(false);
        }
    };

    // Generate avatar initials
    const initials =
        user?.username
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("") || "U";

    const roleNames = {
        customer: "Customer",
        garageManager: "Garage Manager",
        admin: "Administrator"
    };

    const roleName =
        roleNames[user?.role] || user?.role || "Unknown";

    const inputClass =
        "w-full min-w-0 rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-purple-100 transition-colors read-only:bg-gray-50 read-only:text-gray-600 disabled:opacity-60";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-700";

    const iconClass =
        "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400";

    return (

        <DashboardLayout role="customer" user={user}>

            <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div>

                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                        My Profile
                    </h1>

                    <p className="mt-1.5 text-sm text-gray-500">
                        Manage your personal information and account settings.
                    </p>

                </div>

                {/* Loading State */}
                {loading ? (

                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white py-20">

                        <LoaderCircle
                            size={32}
                            className="animate-spin text-primary"
                        />

                        <p className="text-sm text-gray-500">
                            Loading your profile...
                        </p>

                    </div>

                ) : fetchError ? (

                    /* Fetch Error */
                    <div
                        role="alert"
                        className="rounded-2xl border border-red-200 bg-white p-6 text-center"
                    >

                        <AlertCircle
                            size={32}
                            className="mx-auto mb-3 text-red-500"
                        />

                        <p className="break-words text-sm text-red-600">
                            {fetchError}
                        </p>

                        <button
                            type="button"
                            onClick={fetchProfile}
                            className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>

                    </div>

                ) : user && (

                    <>

                        {/* Success Message */}
                        {success && (

                            <div
                                role="status"
                                className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                            >

                                <CircleCheck
                                    size={20}
                                    className="shrink-0"
                                />

                                <p className="min-w-0 flex-1 break-words">
                                    {success}
                                </p>

                                <button
                                    type="button"
                                    aria-label="Dismiss success message"
                                    onClick={() => setSuccess("")}
                                >
                                    <X size={18} />
                                </button>

                            </div>

                        )}

                        {/* Profile Overview */}
                        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                            {/* Profile Cover */}
                            <div className="relative overflow-hidden bg-linear-to-r from-purple-800 via-purple-600 to-purple-400 px-5 py-8 sm:px-8 sm:py-10">

                                {/* Decorative Elements */}
                                <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-white/10" />

                                <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-white/10" />

                                <div className="relative">

                                    <p className="text-xs font-semibold tracking-widest text-purple-200">
                                        AUTOCARE ACCOUNT
                                    </p>

                                    <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white">
                                        Your personal space
                                    </h2>

                                </div>

                            </div>

                            {/* Profile Information */}
                            <div className="px-5 py-6 sm:px-8 sm:py-7">

                                <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">

                                    {/* Avatar */}
                                    <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-full border-4 border-purple-100 bg-purple-50 text-3xl font-bold text-primary">

                                        {initials}

                                    </div>

                                    {/* User Details */}
                                    <div className="min-w-0 flex-1">

                                        <h2 className="break-words text-xl sm:text-2xl font-bold text-gray-900">
                                            {user.username}
                                        </h2>

                                        <p className="mt-1 break-all text-sm text-gray-500">
                                            {user.email}
                                        </p>

                                        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">

                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">

                                                <UserRound size={14} />

                                                {roleName}

                                            </span>

                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                                user.verified
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-amber-50 text-amber-700"
                                            }`}>

                                                {user.verified ? (
                                                    <ShieldCheck size={15} />
                                                ) : (
                                                    <ShieldAlert size={15} />
                                                )}

                                                {user.verified
                                                    ? "Email Verified"
                                                    : "Not Verified"}

                                            </span>

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </section>

                        {/* Personal Information */}
                        <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                                <div className="min-w-0">

                                    <h2 className="text-lg font-bold text-gray-900">
                                        Personal Information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        View and update your contact details.
                                    </p>

                                </div>

                                {!isEditing && (

                                    <button
                                        type="button"
                                        onClick={handleEdit}
                                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-50 px-5 py-3 text-sm font-semibold text-primary hover:bg-purple-100 transition-colors"
                                    >

                                        <Pencil size={17} />

                                        Edit Profile

                                    </button>

                                )}

                            </div>

                            {/* Update Error */}
                            {error && (

                                <div
                                    role="alert"
                                    className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                                >

                                    <AlertCircle
                                        size={19}
                                        className="shrink-0"
                                    />

                                    <p className="min-w-0 break-words">
                                        {error}
                                    </p>

                                </div>

                            )}

                            <form onSubmit={handleUpdateProfile}>

                                <fieldset
                                    disabled={saving}
                                    className="min-w-0"
                                >

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">

                                        {/* Username */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="username"
                                                className={labelClass}
                                            >
                                                Username
                                            </label>

                                            <div className="relative">

                                                <UserRound
                                                    size={18}
                                                    className={iconClass}
                                                />

                                                <input
                                                    id="username"
                                                    name="username"
                                                    type="text"
                                                    autoComplete="username"
                                                    value={formData.username}
                                                    onChange={handleChange}
                                                    readOnly={!isEditing}
                                                    minLength={3}
                                                    maxLength={50}
                                                    required
                                                    className={inputClass}
                                                />

                                            </div>

                                        </div>

                                        {/* Phone Number */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="phone"
                                                className={labelClass}
                                            >
                                                Phone Number
                                            </label>

                                            <div className="relative">

                                                <Phone
                                                    size={18}
                                                    className={iconClass}
                                                />

                                                <input
                                                    id="phone"
                                                    name="phone"
                                                    type="tel"
                                                    inputMode="numeric"
                                                    autoComplete="tel-national"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    readOnly={!isEditing}
                                                    maxLength={10}
                                                    required
                                                    className={inputClass}
                                                />

                                            </div>

                                            {isEditing && (

                                                <p className="mt-2 text-xs text-gray-500">
                                                    Enter your 10-digit mobile number.
                                                </p>

                                            )}

                                        </div>

                                        {/* Email Address */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="email"
                                                className={labelClass}
                                            >
                                                Email Address
                                            </label>

                                            <div className="relative">

                                                <Mail
                                                    size={18}
                                                    className={iconClass}
                                                />

                                                <input
                                                    id="email"
                                                    type="email"
                                                    value={user.email || ""}
                                                    readOnly
                                                    className={`${inputClass} pr-10`}
                                                />

                                                <LockKeyhole
                                                    size={15}
                                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                                />

                                            </div>

                                            <p className="mt-2 text-xs text-gray-400">
                                                Email address cannot be changed here.
                                            </p>

                                        </div>

                                        {/* Account Role */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="role"
                                                className={labelClass}
                                            >
                                                Account Role
                                            </label>

                                            <div className="relative">

                                                <Shield
                                                    size={18}
                                                    className={iconClass}
                                                />

                                                <input
                                                    id="role"
                                                    type="text"
                                                    value={roleName}
                                                    readOnly
                                                    className={`${inputClass} pr-10`}
                                                />

                                                <LockKeyhole
                                                    size={15}
                                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                                />

                                            </div>

                                            <p className="mt-2 text-xs text-gray-400">
                                                Your assigned account type.
                                            </p>

                                        </div>

                                    </div>

                                    {/* Edit Actions */}
                                    {isEditing && (

                                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                            <button
                                                type="button"
                                                onClick={handleCancel}
                                                disabled={saving}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                            >

                                                <X size={17} />

                                                Cancel

                                            </button>

                                            <button
                                                type="submit"
                                                disabled={saving || !hasChanges}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                                            >

                                                {saving ? (

                                                    <>
                                                        <LoaderCircle
                                                            size={18}
                                                            className="animate-spin"
                                                        />

                                                        Saving...
                                                    </>

                                                ) : (

                                                    <>
                                                        <Save size={17} />

                                                        Save Changes
                                                    </>

                                                )}

                                            </button>

                                        </div>

                                    )}

                                </fieldset>

                            </form>

                        </section>

                        {/* Account Verification */}
                        <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                            <h2 className="mb-5 text-lg font-bold text-gray-900">
                                Account Verification
                            </h2>

                            <div className="flex flex-wrap items-start gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4">

                                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                                    user.verified
                                        ? "bg-emerald-100 text-emerald-600"
                                        : "bg-amber-100 text-amber-600"
                                }`}>

                                    {user.verified ? (
                                        <ShieldCheck size={25} />
                                    ) : (
                                        <ShieldAlert size={25} />
                                    )}

                                </div>

                                <div className="min-w-0 flex-1">

                                    <h3 className="text-sm font-semibold text-gray-800">
                                        Email Verification
                                    </h3>

                                    <p className="mt-1 text-xs leading-relaxed text-gray-500">

                                        {user.verified
                                            ? "Your email address has been successfully verified."
                                            : "Your email address has not been verified yet."}

                                    </p>

                                </div>

                                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                    user.verified
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-amber-100 text-amber-700"
                                }`}>

                                    {user.verified
                                        ? "Verified"
                                        : "Not Verified"}

                                </span>

                            </div>

                        </section>

                        {/* Footer */}
                        <p className="pb-2 text-center text-xs text-gray-400">
                            AutoCare · Vehicle Service Management System
                        </p>

                    </>

                )}

            </div>

        </DashboardLayout>
    );
};

export default Profile;
