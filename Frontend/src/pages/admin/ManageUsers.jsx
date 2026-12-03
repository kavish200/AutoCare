
import { useEffect, useState } from "react";

import {
    Users,
    UserRound,
    UserX,
    UserCheck,
    Wrench,
    Mail,
    Phone,
    Search,
    RefreshCw,
    ShieldCheck,
    ShieldAlert,
    Eye,
    Ban,
    X,
    CalendarDays,
    Fingerprint,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    AlertCircle,
    CircleCheck
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

const USERS_PER_PAGE = 5;

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

const roleNames = {
    customer: "Customer",
    garageManager: "Garage Manager"
};

const roleFilters = [
    { label: "All Users", value: "ALL" },
    { label: "Customers", value: "customer" },
    { label: "Garage Managers", value: "garageManager" }
];

const getStatus = user => user.accountStatus || "ACTIVE";

const getInitials = username => {
    return (
        username
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("") || "U"
    );
};

const formatDate = value => {

    if (!value) return "Unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const StatusBadge = ({ status }) => (

    <span
        className={`inline-flex shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
            status === "ACTIVE"
                ? "bg-emerald-100 text-emerald-700"
                : status === "SUSPENDED"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-600"
        }`}
    >
        {status}
    </span>
);

const DetailItem = ({ icon: Icon, label, value }) => (

    <div className="flex min-w-0 items-start gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">

            <Icon size={19} />

        </div>

        <div className="min-w-0 flex-1">

            <p className="text-xs font-medium text-gray-500">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                {value ?? "Unavailable"}
            </p>

        </div>

    </div>
);

const ManageUsers = () => {

    const [admin, setAdmin] = useState(null);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedRole, setSelectedRole] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");

    const [selectedUserId, setSelectedUserId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [processingId, setProcessingId] = useState(null);

    const isProcessing = Boolean(processingId);

    // Fetch registered users
    const fetchUsers = async () => {

        try {

            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/admin/users",
                getConfig()
            );

            const fetchedUsers = response.data.users || [];

            // Never display admin accounts
            setUsers(
                fetchedUsers.filter(
                    user => user.role !== "admin"
                )
            );

        } catch (err) {

            console.error("Error fetching users:", err);

            setFetchError(
                err.response?.data?.message ||
                "Unable to fetch users."
            );

        } finally {
            setLoading(false);
        }
    };

    // Fetch initial data
    useEffect(() => {

        fetchUsers();

        const fetchAdmin = async () => {

            try {

                const response = await api.get(
                    "/auth/getMe",
                    getConfig()
                );

                setAdmin(response.data.user);

            } catch (err) {
                console.error("Error fetching admin:", err);
            }
        };

        fetchAdmin();

    }, []);

    // Automatically dismiss success messages
    useEffect(() => {

        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [success]);

    // Always use latest user information
    const selectedUser = users.find(
        user => user._id === selectedUserId
    );

    // Close expanded details using Escape
    useEffect(() => {

        if (!selectedUserId) return;

        const handleKeyDown = event => {

            if (event.key === "Escape") {
                setSelectedUserId(null);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, [selectedUserId]);

    // User statistics
    const stats = [
        {
            title: "Total Users",
            value: users.length,
            icon: Users,
            color: "bg-purple-50 text-primary",
            role: "ALL",
            status: "ALL"
        },
        {
            title: "Customers",
            value: users.filter(
                user => user.role === "customer"
            ).length,
            icon: UserRound,
            color: "bg-blue-50 text-blue-600",
            role: "customer",
            status: "ALL"
        },
        {
            title: "Garage Managers",
            value: users.filter(
                user => user.role === "garageManager"
            ).length,
            icon: Wrench,
            color: "bg-emerald-50 text-emerald-600",
            role: "garageManager",
            status: "ALL"
        },
        {
            title: "Suspended Accounts",
            value: users.filter(
                user => getStatus(user) === "SUSPENDED"
            ).length,
            icon: UserX,
            color: "bg-red-50 text-red-600",
            role: "ALL",
            status: "SUSPENDED"
        }
    ];

    // Search and filter users
    const filteredUsers = users.filter(user => {

        const matchesRole =
            selectedRole === "ALL" ||
            user.role === selectedRole;

        const matchesStatus =
            selectedStatus === "ALL" ||
            getStatus(user) === selectedStatus;

        const searchableText = [
            user.username,
            user.email,
            user.phone
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(
            searchTerm.trim().toLowerCase()
        );

        return (
            matchesRole &&
            matchesStatus &&
            matchesSearch
        );
    });

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredUsers.length / USERS_PER_PAGE)
    );

    const activePage = Math.min(
        currentPage,
        totalPages
    );

    const startIndex =
        (activePage - 1) * USERS_PER_PAGE;

    const currentUsers = filteredUsers.slice(
        startIndex,
        startIndex + USERS_PER_PAGE
    );

    // Correct invalid page numbers
    useEffect(() => {

        setCurrentPage(previous =>
            Math.min(previous, totalPages)
        );

    }, [totalPages]);

    const handleRoleFilter = role => {

        setSelectedRole(role);
        setCurrentPage(1);
    };

    const handleStatusFilter = status => {

        setSelectedStatus(status);
        setCurrentPage(1);
    };

    const handleSearch = event => {

        setSearchTerm(event.target.value);
        setCurrentPage(1);
    };

    const clearFilters = () => {

        setSelectedRole("ALL");
        setSelectedStatus("ALL");
        setSearchTerm("");
        setCurrentPage(1);
    };

    // Suspend or activate an account
    const handleAccountAction = async (userId, action) => {

        if (isProcessing || loading || fetchError) return;

        const targetUser = users.find(
            user => user._id === userId
        );

        if (!targetUser || targetUser.role === "admin") {

            setError("This account cannot be modified.");
            return;
        }

        const currentStatus = getStatus(targetUser);

        const isAllowed =
            (action === "suspend" &&
                currentStatus === "ACTIVE") ||
            (action === "activate" &&
                currentStatus === "SUSPENDED");

        if (!isAllowed) {

            setError("This account action is not allowed.");
            return;
        }

        const confirmationMessage =
            action === "suspend"
                ? `Suspend "${targetUser.username}"? This account will lose access to protected platform features while suspended.`
                : `Activate "${targetUser.username}" and restore account access?`;

        if (!window.confirm(confirmationMessage)) {
            return;
        }

        try {

            setProcessingId(userId);
            setError("");
            setSuccess("");

            const response = await api.put(
                `/admin/users/${userId}/${action}`,
                {},
                getConfig()
            );

            const nextStatus =
                action === "suspend"
                    ? "SUSPENDED"
                    : "ACTIVE";

            setUsers(previous =>
                previous.map(user =>
                    user._id === userId
                        ? {
                            ...user,
                            accountStatus: nextStatus
                        }
                        : user
                )
            );

            setSuccess(
                response.data.message ||
                (
                    action === "suspend"
                        ? "User suspended successfully!"
                        : "User activated successfully!"
                )
            );

        } catch (err) {

            console.error("Account action error:", err);

            setError(
                err.response?.data?.message ||
                `Unable to ${action} user.`
            );

            // Refresh if account information is outdated
            if ([400, 404, 409].includes(err.response?.status)) {
                await fetchUsers();
            }

        } finally {
            setProcessingId(null);
        }
    };

    const buttonClass =
        "inline-flex min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

    return (

        <DashboardLayout role="admin" user={admin}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            Manage Users
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            View registered users and manage their account access.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchUsers}
                        disabled={loading || isProcessing}
                        className={`${buttonClass} w-full sm:w-auto shrink-0 border border-gray-200 bg-white text-gray-600 hover:bg-purple-50 hover:text-primary`}
                    >

                        <RefreshCw
                            size={18}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh

                    </button>

                </div>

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

                {/* Error Message */}
                {error && (

                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >

                        <AlertCircle
                            size={20}
                            className="shrink-0"
                        />

                        <p className="min-w-0 flex-1 break-words">
                            {error}
                        </p>

                        <button
                            type="button"
                            aria-label="Dismiss error message"
                            onClick={() => setError("")}
                        >
                            <X size={18} />
                        </button>

                    </div>

                )}

                {/* Statistics */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

                    {stats.map(stat => {

                        const Icon = stat.icon;

                        const isSelected =
                            selectedRole === stat.role &&
                            selectedStatus === stat.status;

                        return (

                            <button
                                key={stat.title}
                                type="button"
                                disabled={loading || Boolean(fetchError)}
                                aria-pressed={isSelected}
                                onClick={() => {
                                    setSelectedRole(stat.role);
                                    setSelectedStatus(stat.status);
                                    setSearchTerm("");
                                    setCurrentPage(1);
                                }}
                                className={`min-w-0 rounded-2xl border bg-white p-3 sm:p-5 text-left shadow-sm transition-all ${
                                    isSelected
                                        ? "border-purple-300 ring-1 ring-purple-100"
                                        : "border-gray-200 hover:border-purple-200"
                                }`}
                            >

                                <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl ${stat.color}`}>

                                    <Icon size={23} />

                                </div>

                                {loading ? (

                                    <div className="mt-4 h-8 w-12 animate-pulse rounded-lg bg-gray-100" />

                                ) : (

                                    <p className="mt-4 break-words text-2xl sm:text-3xl font-bold text-gray-900">

                                        {fetchError
                                            ? "N/A"
                                            : stat.value.toLocaleString("en-IN")}

                                    </p>

                                )}

                                <p className="mt-1 text-xs sm:text-sm font-medium text-gray-500">
                                    {stat.title}
                                </p>

                            </button>

                        );
                    })}

                </div>

                {/* Search and Filters */}
                <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm">

                    <div className="relative">

                        <Search
                            size={19}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            aria-label="Search users"
                            value={searchTerm}
                            onChange={handleSearch}
                            placeholder="Search username, email or phone..."
                            className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-purple-100"
                        />

                    </div>

                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                        {/* Role Filters */}
                        <div className="flex flex-wrap gap-2">

                            {roleFilters.map(filter => (

                                <button
                                    key={filter.value}
                                    type="button"
                                    aria-pressed={selectedRole === filter.value}
                                    onClick={() =>
                                        handleRoleFilter(filter.value)
                                    }
                                    className={`rounded-lg px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                                        selectedRole === filter.value
                                            ? "bg-primary text-white"
                                            : "bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-primary"
                                    }`}
                                >

                                    {filter.label}

                                </button>

                            ))}

                        </div>

                        {/* Account Status Filter */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">

                            <label
                                htmlFor="accountStatus"
                                className="shrink-0 text-xs font-medium text-gray-500"
                            >
                                Account Status
                            </label>

                            <select
                                id="accountStatus"
                                value={selectedStatus}
                                onChange={event =>
                                    handleStatusFilter(event.target.value)
                                }
                                className="w-full sm:w-auto min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-primary focus:ring-2 focus:ring-purple-100"
                            >

                                <option value="ALL">
                                    All Statuses
                                </option>

                                <option value="ACTIVE">
                                    Active
                                </option>

                                <option value="SUSPENDED">
                                    Suspended
                                </option>

                            </select>

                        </div>

                    </div>

                </section>

                {/* Users List Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-lg font-bold text-gray-900">
                        Registered Users
                    </h2>

                    {!loading && !fetchError && (

                        <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">

                            {filteredUsers.length} of {users.length} users

                        </span>

                    )}

                </div>

                {/* Loading State */}
                {loading ? (

                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white py-20">

                        <LoaderCircle
                            size={32}
                            className="animate-spin text-primary"
                        />

                        <p className="text-sm text-gray-500">
                            Loading registered users...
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
                            onClick={fetchUsers}
                            disabled={isProcessing}
                            className={`${buttonClass} mt-4 bg-primary text-white hover:bg-primary-dark`}
                        >
                            Try Again
                        </button>

                    </div>

                ) : users.length === 0 ? (

                    /* Empty State */
                    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-primary">

                            <Users size={38} strokeWidth={1.5} />

                        </div>

                        <h3 className="text-xl font-bold text-gray-900">
                            No registered users
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-gray-500">
                            Customers and garage managers will appear here after registration.
                        </p>

                    </div>

                ) : filteredUsers.length === 0 ? (

                    /* No Search Results */
                    <div className="rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center">

                        <Search
                            size={36}
                            className="mx-auto mb-4 text-gray-400"
                        />

                        <h3 className="font-semibold text-gray-900">
                            No matching users
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or filters.
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className={`${buttonClass} mt-4 bg-purple-50 text-primary hover:bg-purple-100`}
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    /* User Cards */
                    <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4 sm:gap-5">

                        {currentUsers.map(user => {

                            const status = getStatus(user);

                            const isSuspended =
                                status === "SUSPENDED";

                            const isActive =
                                status === "ACTIVE";

                            const actionLoading =
                                processingId === user._id;

                            const isExpanded =
                                selectedUser?._id === user._id;

                            return (

                                <article
                                    key={user._id}
                                    className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm transition-all hover:border-purple-200 hover:shadow-md"
                                >

                                    {/* User Header */}
                                    <div className="flex flex-wrap items-start justify-between gap-3">

                                        <div className="flex min-w-0 flex-1 items-center gap-3">

                                            <div className={`flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
                                                user.role === "garageManager"
                                                    ? "bg-blue-100 text-blue-700"
                                                    : "bg-purple-100 text-primary"
                                            }`}>

                                                {getInitials(user.username)}

                                            </div>

                                            <div className="min-w-0">

                                                <h3 className="break-words text-base sm:text-lg font-bold text-gray-900">

                                                    {user.username || "Unnamed User"}

                                                </h3>

                                                <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">

                                                    {user.role === "garageManager"
                                                        ? <Wrench size={14} />
                                                        : <UserRound size={14} />}

                                                    {roleNames[user.role] || user.role}

                                                </div>

                                            </div>

                                        </div>

                                        <StatusBadge status={status} />

                                    </div>

                                    {/* Contact Information */}
                                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-gray-100 pt-5">

                                        <div className="sm:col-span-2">

                                            <DetailItem
                                                icon={Mail}
                                                label="Email Address"
                                                value={user.email}
                                            />

                                        </div>

                                        <DetailItem
                                            icon={Phone}
                                            label="Phone Number"
                                            value={user.phone}
                                        />

                                        <DetailItem
                                            icon={CalendarDays}
                                            label="Joined On"
                                            value={formatDate(user.createdAt)}
                                        />

                                    </div>

                                    {/* Verification Status */}
                                    <div className={`mt-5 flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
                                        user.verified
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-amber-50 text-amber-700"
                                    }`}>

                                        {user.verified ? (

                                            <ShieldCheck
                                                size={17}
                                                className="shrink-0"
                                            />

                                        ) : (

                                            <ShieldAlert
                                                size={17}
                                                className="shrink-0"
                                            />

                                        )}

                                        {user.verified
                                            ? "Email verified"
                                            : "Email verification pending"}

                                    </div>

                                    {/* Actions */}
                                    <div className="mt-auto">

                                        <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 border-t border-gray-100 pt-5">

                                            <button
                                                type="button"
                                                aria-expanded={isExpanded}
                                                onClick={() =>
                                                    setSelectedUserId(
                                                        isExpanded
                                                            ? null
                                                            : user._id
                                                    )
                                                }
                                                className={`${buttonClass} border border-purple-200 bg-purple-50 text-primary hover:bg-purple-100`}
                                            >

                                                <Eye size={17} />

                                                {isExpanded
                                                    ? "Hide Details"
                                                    : "View Details"}

                                            </button>

                                            {(isActive || isSuspended) && (

                                                <button
                                                    type="button"
                                                    disabled={isProcessing}
                                                    onClick={() =>
                                                        handleAccountAction(
                                                            user._id,
                                                            isSuspended
                                                                ? "activate"
                                                                : "suspend"
                                                        )
                                                    }
                                                    className={`${buttonClass} ${
                                                        isSuspended
                                                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                                            : "bg-red-50 text-red-600 hover:bg-red-100"
                                                    }`}
                                                >

                                                    {actionLoading ? (

                                                        <LoaderCircle
                                                            size={17}
                                                            className="shrink-0 animate-spin"
                                                        />

                                                    ) : isSuspended ? (

                                                        <UserCheck size={17} />

                                                    ) : (

                                                        <Ban size={17} />

                                                    )}

                                                    {actionLoading
                                                        ? "Processing..."
                                                        : isSuspended
                                                            ? "Activate"
                                                            : "Suspend"}

                                                </button>

                                            )}

                                        </div>

                                    </div>

                                    {/* Expanded User Details */}
                                    {isExpanded && (

                                        <section className="mt-5 space-y-5 rounded-xl border border-purple-100 bg-purple-50/40 p-4">

                                            <div className="flex items-center justify-between gap-3">

                                                <h4 className="font-bold text-gray-900">
                                                    User Details
                                                </h4>

                                                <button
                                                    type="button"
                                                    aria-label="Close user details"
                                                    onClick={() =>
                                                        setSelectedUserId(null)
                                                    }
                                                    className="rounded-lg bg-white p-2 text-gray-500 hover:text-primary"
                                                >

                                                    <X size={18} />

                                                </button>

                                            </div>

                                            {/* Personal Information */}
                                            <div className="space-y-4">

                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    Personal Information
                                                </h5>

                                                <DetailItem
                                                    icon={UserRound}
                                                    label="Username"
                                                    value={selectedUser.username}
                                                />

                                                <DetailItem
                                                    icon={Mail}
                                                    label="Email Address"
                                                    value={selectedUser.email}
                                                />

                                                <DetailItem
                                                    icon={Phone}
                                                    label="Phone Number"
                                                    value={selectedUser.phone}
                                                />

                                            </div>

                                            {/* Account Information */}
                                            <div className="space-y-4 border-t border-purple-100 pt-5">

                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    Account Information
                                                </h5>

                                                <DetailItem
                                                    icon={Fingerprint}
                                                    label="User ID"
                                                    value={selectedUser._id}
                                                />

                                                <DetailItem
                                                    icon={Users}
                                                    label="Account Role"
                                                    value={
                                                        roleNames[selectedUser.role] ||
                                                        selectedUser.role
                                                    }
                                                />

                                                <DetailItem
                                                    icon={CalendarDays}
                                                    label="Registration Date"
                                                    value={formatDate(
                                                        selectedUser.createdAt
                                                    )}
                                                />

                                                <DetailItem
                                                    icon={
                                                        selectedUser.verified
                                                            ? ShieldCheck
                                                            : ShieldAlert
                                                    }
                                                    label="Email Verification"
                                                    value={
                                                        selectedUser.verified
                                                            ? "Verified"
                                                            : "Not Verified"
                                                    }
                                                />

                                                <div className="flex flex-wrap items-center justify-between gap-3">

                                                    <span className="text-sm text-gray-500">
                                                        Account Status
                                                    </span>

                                                    <StatusBadge
                                                        status={getStatus(selectedUser)}
                                                    />

                                                </div>

                                            </div>

                                        </section>

                                    )}

                                </article>

                            );
                        })}

                    </div>

                )}

                {/* Pagination */}
                {!loading && !fetchError && filteredUsers.length > 0 && (

                    <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-center text-xs sm:text-sm text-gray-500">

                            Showing {startIndex + 1} to{" "}

                            {Math.min(
                                startIndex + USERS_PER_PAGE,
                                filteredUsers.length
                            )}{" "}

                            of {filteredUsers.length} users

                        </p>

                        <div className="flex items-center justify-center gap-2 sm:gap-3">

                            <button
                                type="button"
                                aria-label="Previous page"
                                disabled={activePage <= 1}
                                onClick={() =>
                                    setCurrentPage(activePage - 1)
                                }
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-purple-50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                            >

                                <ChevronLeft size={20} />

                            </button>

                            <span className="px-2 text-xs sm:text-sm font-semibold text-gray-700">

                                Page {activePage} of {totalPages}

                            </span>

                            <button
                                type="button"
                                aria-label="Next page"
                                disabled={activePage >= totalPages}
                                onClick={() =>
                                    setCurrentPage(activePage + 1)
                                }
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-purple-50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                            >

                                <ChevronRight size={20} />

                            </button>

                        </div>

                    </div>

                )}

                {/* Footer */}
                <p className="pb-2 text-center text-xs text-gray-400">
                    AutoCare · User Administration
                </p>

            </div>

        </DashboardLayout>
    );
};

export default ManageUsers;
