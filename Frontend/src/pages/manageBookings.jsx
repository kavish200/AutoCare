
import { useEffect, useState } from "react";

import {
    ClipboardList,
    Clock3,
    CalendarCheck,
    CircleCheck,
    CalendarDays,
    CarFront,
    Wrench,
    UserRound,
    Mail,
    Phone,
    Search,
    RefreshCw,
    LoaderCircle,
    AlertCircle,
    CircleX,
    Check,
    X
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

const statusStyles = {
    BOOKED: "bg-amber-100 text-amber-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
    CANCELLED: "bg-red-100 text-red-700"
};

const filters = [
    { label: "All Bookings", value: "ALL" },
    { label: "Pending", value: "BOOKED" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Cancelled", value: "CANCELLED" }
];

const allowedTransitions = {
    BOOKED: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: []
};

const formatPrice = (price) => {

    if (
        price === null ||
        price === undefined ||
        !Number.isFinite(Number(price))
    ) {
        return "Unavailable";
    }

    return Number(price).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
};

const formatDate = (value) => {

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

const formatTime = (value) => {

    if (!value) return "Unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
};

const ManageBookings = () => {

    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);

    const [fetchError, setFetchError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    const [updatingAction, setUpdatingAction] = useState(null);

    const isUpdating = Boolean(updatingAction);

    // Fetch garage bookings
    const fetchBookings = async () => {

        try {

            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/booking/garageBookings",
                getConfig()
            );

            setBookings(response.data.bookings || []);

        } catch (err) {

            console.error("Error fetching bookings:", err);

            setFetchError(
                err.response?.data?.message ||
                "Unable to fetch bookings."
            );

        } finally {
            setLoading(false);
        }
    };

    // Fetch initial information
    useEffect(() => {

        fetchBookings();

        const fetchUser = async () => {

            try {

                const response = await api.get(
                    "/auth/getMe",
                    getConfig()
                );

                setUser(response.data.user);

            } catch (err) {
                console.error("Error fetching user:", err);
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

    // Update booking status
    const handleUpdateStatus = async (bookingId, status) => {

        if (isUpdating || loading || fetchError) return;

        const booking = bookings.find(
            item => item._id === bookingId
        );

        if (
            !booking ||
            !allowedTransitions[booking.status]?.includes(status)
        ) {

            setError("This booking status change is not allowed.");
            return;
        }

        const action = {
            CONFIRMED: "accept",
            CANCELLED: "reject",
            COMPLETED: "complete"
        }[status];

        const confirmAction = window.confirm(
            `Are you sure you want to ${action} this booking?`
        );

        if (!confirmAction) return;

        try {

            setUpdatingAction({
                id: bookingId,
                status
            });

            setError("");
            setSuccess("");

            await api.put(
                `/booking/updateBookingStatus/${bookingId}`,
                { status },
                getConfig()
            );

            // Update the local booking status
            setBookings(prevBookings =>
                prevBookings.map(item =>
                    item._id === bookingId
                        ? { ...item, status }
                        : item
                )
            );

            const successMessages = {
                CONFIRMED: "Booking accepted successfully!",
                CANCELLED: "Booking rejected successfully!",
                COMPLETED: "Booking marked as completed successfully!"
            };

            setSuccess(successMessages[status]);

        } catch (err) {

            console.error("Booking update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update booking status."
            );

            // Refresh stale booking information after a conflict
            if (err.response?.status === 409) {
                await fetchBookings();
            }

        } finally {
            setUpdatingAction(null);
        }
    };

    // Booking statistics
    const stats = [
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: ClipboardList,
            color: "bg-purple-50 text-primary",
            filter: "ALL"
        },
        {
            title: "Pending Requests",
            value: bookings.filter(
                booking => booking.status === "BOOKED"
            ).length,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
            filter: "BOOKED"
        },
        {
            title: "Confirmed",
            value: bookings.filter(
                booking => booking.status === "CONFIRMED"
            ).length,
            icon: CalendarCheck,
            color: "bg-blue-50 text-blue-600",
            filter: "CONFIRMED"
        },
        {
            title: "Completed",
            value: bookings.filter(
                booking => booking.status === "COMPLETED"
            ).length,
            icon: CircleCheck,
            color: "bg-emerald-50 text-emerald-600",
            filter: "COMPLETED"
        }
    ];

    // Filter and search bookings
    const filteredBookings = bookings.filter(booking => {

        const matchesStatus =
            selectedStatus === "ALL" ||
            booking.status === selectedStatus;

        const searchableText = [
            booking.customer?.username,
            booking.customer?.email,
            booking.customer?.phone,
            booking.vehicle?.brand,
            booking.vehicle?.model,
            booking.vehicle?.registrationNumber,
            booking.service?.name,
            booking.status
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch = searchableText.includes(
            searchQuery.trim().toLowerCase()
        );

        return matchesStatus && matchesSearch;
    });

    // Check which action is currently processing
    const isActionLoading = (bookingId, status) =>
        updatingAction?.id === bookingId &&
        updatingAction?.status === status;

    const actionButtonClass =
        "inline-flex min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

    return (

        <DashboardLayout role="garageManager" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            Manage Bookings
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Manage customer appointments and service requests.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchBookings}
                        disabled={loading || isUpdating}
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-purple-50 hover:text-primary disabled:opacity-50"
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
                                onClick={() => setSelectedStatus(stat.filter)}
                                className={`min-w-0 rounded-2xl border bg-white p-3 sm:p-5 text-left shadow-sm transition-all disabled:cursor-default ${
                                    selectedStatus === stat.filter
                                        ? "border-purple-300 ring-1 ring-purple-100"
                                        : "border-gray-200 hover:border-purple-200"
                                }`}
                            >

                                <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl ${stat.color}`}>

                                    <Icon size={22} />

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
                            aria-label="Search bookings"
                            placeholder="Search customer, vehicle or service..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-purple-100"
                        />

                    </div>

                    {/* Status Filters */}
                    <div className="mt-4 flex flex-wrap gap-2">

                        {filters.map(filter => (

                            <button
                                key={filter.value}
                                type="button"
                                aria-pressed={selectedStatus === filter.value}
                                onClick={() => setSelectedStatus(filter.value)}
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

                {/* Booking List Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-lg font-bold text-gray-900">
                        Customer Appointments
                    </h2>

                    {!loading && !fetchError && (

                        <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">

                            {filteredBookings.length} of {bookings.length} bookings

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
                            Loading customer bookings...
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
                            onClick={fetchBookings}
                            disabled={isUpdating}
                            className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >
                            Try Again
                        </button>

                    </div>

                ) : bookings.length === 0 ? (

                    /* Empty State */
                    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-primary">

                            <ClipboardList
                                size={38}
                                strokeWidth={1.5}
                            />

                        </div>

                        <h3 className="text-xl font-bold text-gray-900">
                            No bookings received yet
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                            Customer service requests will appear here when appointments are booked for your garage.
                        </p>

                    </div>

                ) : filteredBookings.length === 0 ? (

                    /* No Search Results */
                    <div className="rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center">

                        <Search
                            size={36}
                            className="mx-auto mb-4 text-gray-400"
                        />

                        <h3 className="font-semibold text-gray-900">
                            No matching bookings
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or selected status.
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery("");
                                setSelectedStatus("ALL");
                            }}
                            className="mt-4 rounded-xl bg-purple-50 px-5 py-3 text-sm font-semibold text-primary hover:bg-purple-100"
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    /* Booking Cards */
                    <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4 sm:gap-5">

                        {filteredBookings.map(booking => (

                            <article
                                key={booking._id}
                                className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm hover:border-purple-200 hover:shadow-md transition-all"
                            >

                                {/* Card Header */}
                                <div className="flex flex-wrap items-start justify-between gap-3">

                                    <div className="flex min-w-0 flex-1 items-start gap-3">

                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">

                                            <Wrench size={24} />

                                        </div>

                                        <div className="min-w-0">

                                            <h3 className="break-words text-base sm:text-lg font-bold text-gray-900">

                                                {booking.service?.name ||
                                                    "Service unavailable"}

                                            </h3>

                                            <p className="mt-1 text-xs sm:text-sm text-gray-500">
                                                Customer service appointment
                                            </p>

                                        </div>

                                    </div>

                                    <span className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] sm:text-xs font-semibold ${
                                        statusStyles[booking.status] ||
                                        "bg-gray-100 text-gray-600"
                                    }`}>

                                        {booking.status || "UNKNOWN"}

                                    </span>

                                </div>

                                {/* Booking Information */}
                                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-gray-100 pt-5">

                                    {/* Customer Information */}
                                    <div className="flex min-w-0 items-start gap-3">

                                        <UserRound
                                            size={20}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />

                                        <div className="min-w-0 flex-1">

                                            <p className="text-xs text-gray-500">
                                                Customer
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-gray-800">

                                                {booking.customer?.username ||
                                                    "Customer unavailable"}

                                            </p>

                                            <div className="mt-2 flex items-start gap-2">

                                                <Mail
                                                    size={14}
                                                    className="mt-0.5 shrink-0 text-gray-400"
                                                />

                                                <span className="min-w-0 break-all text-xs text-gray-500">

                                                    {booking.customer?.email ||
                                                        "Email unavailable"}

                                                </span>

                                            </div>

                                            <div className="mt-2 flex items-center gap-2">

                                                <Phone
                                                    size={14}
                                                    className="shrink-0 text-gray-400"
                                                />

                                                <span className="min-w-0 break-all text-xs text-gray-500">

                                                    {booking.customer?.phone ??
                                                        "Phone unavailable"}

                                                </span>

                                            </div>

                                        </div>

                                    </div>

                                    {/* Vehicle Information */}
                                    <div className="flex min-w-0 items-start gap-3">

                                        <CarFront
                                            size={20}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />

                                        <div className="min-w-0 flex-1">

                                            <p className="text-xs text-gray-500">
                                                Vehicle
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-gray-800">

                                                {[
                                                    booking.vehicle?.brand,
                                                    booking.vehicle?.model
                                                ].filter(Boolean).join(" ") ||
                                                    "Vehicle unavailable"}

                                            </p>

                                            <span className="mt-2 inline-block max-w-full break-all rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-semibold text-gray-600">

                                                {booking.vehicle?.registrationNumber ||
                                                    "Registration unavailable"}

                                            </span>

                                        </div>

                                    </div>

                                    {/* Appointment */}
                                    <div className="flex min-w-0 items-start gap-3">

                                        <CalendarDays
                                            size={20}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />

                                        <div className="min-w-0">

                                            <p className="text-xs text-gray-500">
                                                Appointment
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-gray-800">

                                                {formatDate(booking.appointmentDate)}

                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">

                                                {formatTime(booking.appointmentDate)}

                                            </p>

                                        </div>

                                    </div>

                                    {/* Service Price */}
                                    <div className="min-w-0 rounded-xl bg-purple-50 p-3">

                                        <p className="text-xs font-medium text-gray-500">
                                            Service Price
                                        </p>

                                        <p className="mt-1 break-words text-xl font-bold text-primary">

                                            {formatPrice(booking.service?.price)}

                                        </p>

                                    </div>

                                </div>

                                {/* Booking Actions */}
                                <div className="mt-auto">

                                    <div className="mt-5 border-t border-gray-100 pt-5">

                                        {/* Pending Booking */}
                                        {booking.status === "BOOKED" && (

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                                                <button
                                                    type="button"
                                                    disabled={isUpdating}
                                                    onClick={() =>
                                                        handleUpdateStatus(
                                                            booking._id,
                                                            "CONFIRMED"
                                                        )
                                                    }
                                                    className={`${actionButtonClass} bg-emerald-600 text-white hover:bg-emerald-700`}
                                                >

                                                    {isActionLoading(
                                                        booking._id,
                                                        "CONFIRMED"
                                                    ) ? (

                                                        <>
                                                            <LoaderCircle
                                                                size={17}
                                                                className="shrink-0 animate-spin"
                                                            />

                                                            Accepting...
                                                        </>

                                                    ) : (

                                                        <>
                                                            <Check size={18} />

                                                            Accept Booking
                                                        </>

                                                    )}

                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isUpdating}
                                                    onClick={() =>
                                                        handleUpdateStatus(
                                                            booking._id,
                                                            "CANCELLED"
                                                        )
                                                    }
                                                    className={`${actionButtonClass} bg-red-50 text-red-600 hover:bg-red-100`}
                                                >

                                                    {isActionLoading(
                                                        booking._id,
                                                        "CANCELLED"
                                                    ) ? (

                                                        <>
                                                            <LoaderCircle
                                                                size={17}
                                                                className="shrink-0 animate-spin"
                                                            />

                                                            Rejecting...
                                                        </>

                                                    ) : (

                                                        <>
                                                            <X size={18} />

                                                            Reject Booking
                                                        </>

                                                    )}

                                                </button>

                                            </div>

                                        )}

                                        {/* Confirmed Booking */}
                                        {booking.status === "CONFIRMED" && (

                                            <button
                                                type="button"
                                                disabled={isUpdating}
                                                onClick={() =>
                                                    handleUpdateStatus(
                                                        booking._id,
                                                        "COMPLETED"
                                                    )
                                                }
                                                className={`${actionButtonClass} w-full bg-primary text-white hover:bg-primary-dark`}
                                            >

                                                {isActionLoading(
                                                    booking._id,
                                                    "COMPLETED"
                                                ) ? (

                                                    <>
                                                        <LoaderCircle
                                                            size={18}
                                                            className="shrink-0 animate-spin"
                                                        />

                                                        Completing...
                                                    </>

                                                ) : (

                                                    <>
                                                        <CircleCheck size={18} />

                                                        Mark as Completed
                                                    </>

                                                )}

                                            </button>

                                        )}

                                        {/* Completed Booking */}
                                        {booking.status === "COMPLETED" && (

                                            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">

                                                <CircleCheck
                                                    size={19}
                                                    className="shrink-0"
                                                />

                                                Service Completed

                                            </div>

                                        )}

                                        {/* Cancelled Booking */}
                                        {booking.status === "CANCELLED" && (

                                            <div className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">

                                                <CircleX
                                                    size={19}
                                                    className="shrink-0"
                                                />

                                                Booking Cancelled

                                            </div>

                                        )}

                                    </div>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

                {/* Footer */}
                <p className="pb-2 text-center text-xs text-gray-400">
                    AutoCare · Garage Management System
                </p>

            </div>

        </DashboardLayout>
    );
};

export default ManageBookings;
