
import { useEffect, useState } from "react";

import {
    Warehouse,
    Clock3,
    ShieldCheck,
    ShieldAlert,
    Search,
    RefreshCw,
    MapPin,
    UserRound,
    Phone,
    Mail,
    Eye,
    Check,
    X,
    Trash2,
    Ban,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    AlertCircle,
    CircleCheck
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

const GARAGES_PER_PAGE = 5;

const statusStyles = {
    PENDING: "bg-amber-100 text-amber-700",
    APPROVED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-red-100 text-red-700",
    SUSPENDED: "bg-orange-100 text-orange-700"
};

const filters = [
    { label: "All Garages", value: "ALL" },
    { label: "Pending", value: "PENDING" },
    { label: "Approved", value: "APPROVED" },
    { label: "Rejected", value: "REJECTED" },
    { label: "Suspended", value: "SUSPENDED" }
];

const garageActions = {
    PENDING: [
        {
            label: "Approve",
            action: "approve",
            nextStatus: "APPROVED",
            icon: Check,
            color: "bg-emerald-600 text-white hover:bg-emerald-700"
        },
        {
            label: "Reject",
            action: "reject",
            nextStatus: "REJECTED",
            icon: X,
            color: "bg-red-50 text-red-600 hover:bg-red-100"
        }
    ],

    APPROVED: [
        {
            label: "Suspend",
            action: "suspend",
            nextStatus: "SUSPENDED",
            icon: Ban,
            color: "bg-orange-50 text-orange-700 hover:bg-orange-100"
        }
    ],

    SUSPENDED: [
        {
            label: "Reactivate",
            action: "reactivate",
            nextStatus: "APPROVED",
            icon: RotateCcw,
            color: "bg-blue-50 text-blue-700 hover:bg-blue-100"
        }
    ],

    REJECTED: [
        {
            label: "Delete",
            action: "delete",
            icon: Trash2,
            color: "bg-red-50 text-red-600 hover:bg-red-100"
        }
    ]
};

const StatusBadge = ({ status }) => (
    <span
        className={`inline-flex shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
            statusStyles[status] ||
            "bg-gray-100 text-gray-600"
        }`}
    >
        {status || "UNKNOWN"}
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

const ManageGarages = () => {

    const [user, setUser] = useState(null);
    const [garages, setGarages] = useState([]);

    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedGarageId, setSelectedGarageId] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [processingAction, setProcessingAction] = useState(null);

    const isProcessing = Boolean(processingAction);

    // Fetch all garages
    const fetchGarages = async () => {

        try {

            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/admin/garages",
                getConfig()
            );

            setGarages(response.data.garages || []);

        } catch (err) {

            console.error("Error fetching garages:", err);

            setFetchError(
                err.response?.data?.message ||
                "Unable to fetch garages."
            );

        } finally {
            setLoading(false);
        }
    };

    // Initial data
    useEffect(() => {

        fetchGarages();

        const fetchUser = async () => {

            try {

                const response = await api.get(
                    "/auth/getMe",
                    getConfig()
                );

                setUser(response.data.user);

            } catch (err) {
                console.error("Error fetching admin:", err);
            }
        };

        fetchUser();

    }, []);

    // Automatically dismiss success messages
    useEffect(() => {

        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [success]);

    // Always derive selected garage from latest state
    const selectedGarage = garages.find(
        garage => garage._id === selectedGarageId
    );

    // Close details using Escape
    useEffect(() => {

        if (!selectedGarageId) return;

        const handleKeyDown = event => {

            if (event.key === "Escape") {
                setSelectedGarageId(null);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, [selectedGarageId]);

    // Statistics
    const stats = [
        {
            title: "Total Garages",
            value: garages.length,
            icon: Warehouse,
            color: "bg-purple-50 text-primary",
            filter: "ALL"
        },
        {
            title: "Pending Approval",
            value: garages.filter(
                garage => garage.status === "PENDING"
            ).length,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
            filter: "PENDING"
        },
        {
            title: "Approved Garages",
            value: garages.filter(
                garage => garage.status === "APPROVED"
            ).length,
            icon: ShieldCheck,
            color: "bg-emerald-50 text-emerald-600",
            filter: "APPROVED"
        },
        {
            title: "Suspended Garages",
            value: garages.filter(
                garage => garage.status === "SUSPENDED"
            ).length,
            icon: ShieldAlert,
            color: "bg-orange-50 text-orange-600",
            filter: "SUSPENDED"
        }
    ];

    // Search and filter
    const filteredGarages = garages.filter(garage => {

        const matchesStatus =
            selectedStatus === "ALL" ||
            garage.status === selectedStatus;

        const searchableText = [
            garage.name,
            garage.phone,
            garage.address,
            garage.owner?.username,
            garage.owner?.email,
            garage.owner?.phone,
            garage.status
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(
            searchTerm.trim().toLowerCase()
        );

        return matchesStatus && matchesSearch;
    });

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredGarages.length / GARAGES_PER_PAGE)
    );

    const activePage = Math.min(currentPage, totalPages);

    const startIndex =
        (activePage - 1) * GARAGES_PER_PAGE;

    const currentGarages = filteredGarages.slice(
        startIndex,
        startIndex + GARAGES_PER_PAGE
    );

    // Prevent invalid pages after deleting or filtering
    useEffect(() => {

        setCurrentPage(previous =>
            Math.min(previous, totalPages)
        );

    }, [totalPages]);

    const handleFilter = status => {

        setSelectedStatus(status);
        setCurrentPage(1);
    };

    const handleSearch = event => {

        setSearchTerm(event.target.value);
        setCurrentPage(1);
    };

    // Reusable garage management handler
    const handleGarageAction = async (garageId, actionName) => {

        if (isProcessing || loading || fetchError) return;

        const garage = garages.find(
            item => item._id === garageId
        );

        const action = garageActions[garage?.status]?.find(
            item => item.action === actionName
        );

        if (!garage || !action) {

            setError("This garage action is not allowed.");
            return;
        }

        const confirmationMessages = {
            approve: `Approve "${garage.name || "this garage"}"?`,
            reject: `Reject "${garage.name || "this garage"}"?`,
            suspend: `Suspend "${garage.name || "this garage"}"?`,
            reactivate: `Reactivate "${garage.name || "this garage"}"?`,
            delete: `Permanently delete "${garage.name || "this garage"}"? This action cannot be undone.`
        };

        if (!window.confirm(confirmationMessages[actionName])) {
            return;
        }

        try {

            setProcessingAction({
                id: garageId,
                action: actionName
            });

            setError("");
            setSuccess("");

            // Permanently delete rejected garage
            if (actionName === "delete") {

                const response = await api.delete(
                    `/admin/garages/${garageId}`,
                    getConfig()
                );

                setGarages(previous =>
                    previous.filter(
                        item => item._id !== garageId
                    )
                );

                if (selectedGarageId === garageId) {
                    setSelectedGarageId(null);
                }

                setSuccess(
                    response.data.message ||
                    "Garage deleted successfully!"
                );

            } else {

                // Approve, reject, suspend or reactivate
                await api.put(
                    `/admin/garages/${garageId}/${actionName}`,
                    {},
                    getConfig()
                );

                setGarages(previous =>
                    previous.map(item =>
                        item._id === garageId
                            ? {
                                ...item,
                                status: action.nextStatus
                            }
                            : item
                    )
                );

                const successMessages = {
                    approve: "Garage approved successfully!",
                    reject: "Garage rejected successfully!",
                    suspend: "Garage suspended successfully!",
                    reactivate: "Garage reactivated successfully!"
                };

                setSuccess(successMessages[actionName]);
            }

        } catch (err) {

            console.error("Garage action error:", err);

            setError(
                err.response?.data?.message ||
                `Unable to ${actionName} garage.`
            );

            // Refresh stale garage information
            if ([400, 404, 409].includes(err.response?.status)) {
                await fetchGarages();
            }

        } finally {
            setProcessingAction(null);
        }
    };

    const buttonClass =
        "inline-flex min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

    return (

        <DashboardLayout role="admin" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            Manage Garages
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Review garage registrations and manage platform access.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchGarages}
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

                {/* Action Error */}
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

                        return (

                            <button
                                key={stat.title}
                                type="button"
                                disabled={loading || Boolean(fetchError)}
                                aria-pressed={selectedStatus === stat.filter}
                                onClick={() => handleFilter(stat.filter)}
                                className={`min-w-0 rounded-2xl border bg-white p-3 sm:p-5 text-left shadow-sm transition-all ${
                                    selectedStatus === stat.filter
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

                                    <p className="mt-4 text-2xl sm:text-3xl font-bold text-gray-900">

                                        {fetchError ? "N/A" : stat.value}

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
                <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm">

                    <div className="relative">

                        <Search
                            size={19}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            aria-label="Search garages"
                            value={searchTerm}
                            onChange={handleSearch}
                            placeholder="Search garage, owner or address..."
                            className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-purple-100"
                        />

                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">

                        {filters.map(filter => (

                            <button
                                key={filter.value}
                                type="button"
                                aria-pressed={selectedStatus === filter.value}
                                onClick={() => handleFilter(filter.value)}
                                className={`rounded-lg px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                                    selectedStatus === filter.value
                                        ? "bg-primary text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-primary"
                                }`}
                            >

                                {filter.label}

                            </button>

                        ))}

                    </div>

                </section>

                {/* Garage List Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-lg font-bold text-gray-900">
                        Registered Garages
                    </h2>

                    {!loading && !fetchError && (

                        <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">

                            {filteredGarages.length} of {garages.length} garages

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
                            Loading registered garages...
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
                            onClick={fetchGarages}
                            disabled={isProcessing}
                            className={`${buttonClass} mt-4 bg-primary text-white`}
                        >
                            Try Again
                        </button>

                    </div>

                ) : garages.length === 0 ? (

                    /* Empty State */
                    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-primary">

                            <Warehouse
                                size={38}
                                strokeWidth={1.5}
                            />

                        </div>

                        <h3 className="text-xl font-bold text-gray-900">
                            No registered garages
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-gray-500">
                            New garage registration requests will appear here.
                        </p>

                    </div>

                ) : filteredGarages.length === 0 ? (

                    /* No Search Results */
                    <div className="rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center">

                        <Search
                            size={36}
                            className="mx-auto mb-4 text-gray-400"
                        />

                        <h3 className="font-semibold text-gray-900">
                            No matching garages
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or selected status.
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                setSearchTerm("");
                                handleFilter("ALL");
                            }}
                            className={`${buttonClass} mt-4 bg-purple-50 text-primary hover:bg-purple-100`}
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    /* Garage Cards */
                    <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4 sm:gap-5">

                        {currentGarages.map(garage => (

                            <article
                                key={garage._id}
                                className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm transition-all hover:border-purple-200 hover:shadow-md"
                            >

                                {/* Garage Header */}
                                <div className="flex flex-wrap items-start justify-between gap-3">

                                    <div className="flex min-w-0 flex-1 items-start gap-3">

                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">

                                            <Warehouse size={24} />

                                        </div>

                                        <div className="min-w-0">

                                            <h3 className="break-words text-base sm:text-lg font-bold text-gray-900">

                                                {garage.name || "Unnamed Garage"}

                                            </h3>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Registered Service Centre
                                            </p>

                                        </div>

                                    </div>

                                    <StatusBadge status={garage.status} />

                                </div>

                                {/* Garage Information */}
                                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-gray-100 pt-5">

                                    <DetailItem
                                        icon={UserRound}
                                        label="Garage Owner"
                                        value={
                                            garage.owner?.username ||
                                            "Owner unavailable"
                                        }
                                    />

                                    <DetailItem
                                        icon={Phone}
                                        label="Garage Phone"
                                        value={garage.phone}
                                    />

                                    <div className="sm:col-span-2">

                                        <DetailItem
                                            icon={MapPin}
                                            label="Garage Address"
                                            value={garage.address}
                                        />

                                    </div>

                                </div>

                                {/* Missing Owner Warning */}
                                {!garage.owner && (

                                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-700">

                                        <AlertCircle
                                            size={16}
                                            className="shrink-0"
                                        />

                                        <p>
                                            Owner information is unavailable for this garage.
                                        </p>

                                    </div>

                                )}

                                {/* Actions */}
                                <div className="mt-auto">

                                    <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 border-t border-gray-100 pt-5">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedGarageId(
                                                    selectedGarageId === garage._id
                                                        ? null
                                                        : garage._id
                                                )
                                            }
                                            aria-expanded={selectedGarageId === garage._id}
                                            className={`${buttonClass} border border-purple-200 bg-purple-50 text-primary hover:bg-purple-100`}
                                        >

                                            <Eye size={17} />

                                            {selectedGarageId === garage._id
                                                ? "Hide Details"
                                                : "View Details"}

                                        </button>

                                        {(garageActions[garage.status] || []).map(action => {

                                            const Icon = action.icon;

                                            const actionLoading =
                                                processingAction?.id === garage._id &&
                                                processingAction?.action === action.action;

                                            return (

                                                <button
                                                    key={action.action}
                                                    type="button"
                                                    disabled={isProcessing}
                                                    onClick={() =>
                                                        handleGarageAction(
                                                            garage._id,
                                                            action.action
                                                        )
                                                    }
                                                    className={`${buttonClass} ${action.color}`}
                                                >

                                                    {actionLoading ? (

                                                        <LoaderCircle
                                                            size={17}
                                                            className="shrink-0 animate-spin"
                                                        />

                                                    ) : (

                                                        <Icon
                                                            size={17}
                                                            className="shrink-0"
                                                        />

                                                    )}

                                                    {actionLoading
                                                        ? "Processing..."
                                                        : action.label}

                                                </button>

                                            );
                                        })}

                                    </div>

                                </div>

                                {/* Expanded Garage Details */}
                                {selectedGarage?._id === garage._id && (

                                    <section className="mt-5 space-y-5 rounded-xl border border-purple-100 bg-purple-50/40 p-4">

                                        <div className="flex items-center justify-between gap-3">

                                            <h4 className="font-bold text-gray-900">
                                                Garage Details
                                            </h4>

                                            <button
                                                type="button"
                                                aria-label="Close garage details"
                                                onClick={() => setSelectedGarageId(null)}
                                                className="rounded-lg bg-white p-2 text-gray-500 hover:text-primary"
                                            >

                                                <X size={18} />

                                            </button>

                                        </div>

                                        <div className="space-y-4">

                                            <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                Garage Information
                                            </h5>

                                            <DetailItem
                                                icon={Warehouse}
                                                label="Garage Name"
                                                value={selectedGarage.name}
                                            />

                                            <DetailItem
                                                icon={Phone}
                                                label="Phone Number"
                                                value={selectedGarage.phone}
                                            />

                                            <DetailItem
                                                icon={MapPin}
                                                label="Address"
                                                value={selectedGarage.address}
                                            />

                                            <div className="flex flex-wrap items-center justify-between gap-3">

                                                <span className="text-sm text-gray-500">
                                                    Current Status
                                                </span>

                                                <StatusBadge
                                                    status={selectedGarage.status}
                                                />

                                            </div>

                                        </div>

                                        <div className="space-y-4 border-t border-purple-100 pt-5">

                                            <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                Owner Information
                                            </h5>

                                            <DetailItem
                                                icon={UserRound}
                                                label="Owner Name"
                                                value={selectedGarage.owner?.username}
                                            />

                                            <DetailItem
                                                icon={Mail}
                                                label="Email Address"
                                                value={selectedGarage.owner?.email}
                                            />

                                            <DetailItem
                                                icon={Phone}
                                                label="Owner Phone"
                                                value={selectedGarage.owner?.phone}
                                            />

                                        </div>

                                    </section>

                                )}

                            </article>

                        ))}

                    </div>

                )}

                {/* Pagination */}
                {!loading && !fetchError && filteredGarages.length > 0 && (

                    <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-center text-xs sm:text-sm text-gray-500">

                            Showing {startIndex + 1} to{" "}

                            {Math.min(
                                startIndex + GARAGES_PER_PAGE,
                                filteredGarages.length
                            )}{" "}

                            of {filteredGarages.length} garages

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
                    AutoCare · Garage Administration
                </p>

            </div>

        </DashboardLayout>
    );
};

export default ManageGarages;
