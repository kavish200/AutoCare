
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    ClipboardList,
    Clock3,
    CalendarCheck,
    CircleCheck,
    CalendarDays,
    CarFront,
    Wrench,
    MapPin,
    Plus,
    Search,
    LoaderCircle,
    AlertCircle,
    X,
    CircleX,
    RefreshCw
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
    { label: "Booked", value: "BOOKED" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Cancelled", value: "CANCELLED" }
];

const MyBookings = () => {

    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    const [cancellingId, setCancellingId] = useState(null);

    // Fetch all customer bookings
    const fetchBookings = async () => {

        try {
            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/booking/myBookings",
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

    // Initial data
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

    // Automatically dismiss success message
    useEffect(() => {

        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [success]);

    // Cancel booking
    const handleCancelBooking = async (bookingId) => {

        if (cancellingId || loading) return;

        const booking = bookings.find(
            item => item._id === bookingId
        );

        if (
            !booking ||
            !["BOOKED", "CONFIRMED"].includes(booking.status)
        ) {
            return;
        }

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmCancel) return;

        try {
            setCancellingId(bookingId);
            setError("");
            setSuccess("");

            await api.put(
                `/booking/cancelBooking/${bookingId}`,
                {},
                getConfig()
            );

            setBookings(prevBookings =>
                prevBookings.map(booking =>
                    booking._id === bookingId
                        ? {
                            ...booking,
                            status: "CANCELLED"
                        }
                        : booking
                )
            );

            setSuccess("Booking cancelled successfully!");

        } catch (err) {

            console.error("Cancellation error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to cancel booking."
            );

        } finally {
            setCancellingId(null);
        }
    };

    // Dashboard statistics
    const stats = [
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: ClipboardList,
            color: "bg-purple-50 text-primary"
        },
        {
            title: "Pending",
            value: bookings.filter(
                booking => booking.status === "BOOKED"
            ).length,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600"
        },
        {
            title: "Confirmed",
            value: bookings.filter(
                booking => booking.status === "CONFIRMED"
            ).length,
            icon: CalendarCheck,
            color: "bg-blue-50 text-blue-600"
        },
        {
            title: "Completed",
            value: bookings.filter(
                booking => booking.status === "COMPLETED"
            ).length,
            icon: CircleCheck,
            color: "bg-emerald-50 text-emerald-600"
        }
    ];

    // Filter and search bookings
    const filteredBookings = bookings.filter(booking => {

        const matchesStatus =
            selectedStatus === "ALL" ||
            booking.status === selectedStatus;

        const searchableText = [
            booking.service?.name,
            booking.garage?.name,
            booking.garage?.address,
            booking.vehicle?.brand,
            booking.vehicle?.model,
            booking.vehicle?.registrationNumber,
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

    // Format appointment date
    const formatDate = (value) => {

        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // Format appointment time
    const formatTime = (value) => {

        if (!value) return "Not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });
    };

    // Format service price
    const formatPrice = (price) => {

        if (
            price === undefined ||
            price === null ||
            !Number.isFinite(Number(price))
        ) {
            return "Unavailable";
        }

        return Number(price).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
    };

    return (

        <DashboardLayout role="customer" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            My Bookings
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Track and manage your service appointments.
                        </p>

                    </div>

                    <Link
                        to="/customer/book-service"
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
                    >
                        <Plus size={19} />
                        New Booking
                    </Link>

                </div>

                {/* Success Message */}
                {success && (

                    <div
                        role="status"
                        className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                    >

                        <CircleCheck size={20} className="shrink-0" />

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

                {/* Cancellation Error */}
                {error && (

                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >

                        <AlertCircle size={20} className="shrink-0" />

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

                {/* Statistics Cards */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

                    {stats.map(stat => {

                        const Icon = stat.icon;

                        return (

                            <article
                                key={stat.title}
                                className="min-w-0 rounded-2xl border border-gray-200 bg-white p-3 sm:p-5 shadow-sm"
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

                            </article>

                        );
                    })}

                </div>

                {/* Search and Filters */}
                <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <div className="relative w-full sm:max-w-sm">

                            <Search
                                size={18}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="search"
                                aria-label="Search bookings"
                                placeholder="Search bookings..."
                                value={searchQuery}
                                onChange={(e) =>
                                    setSearchQuery(e.target.value)
                                }
                                className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-purple-100"
                            />

                        </div>

                        <button
                            type="button"
                            onClick={fetchBookings}
                            disabled={loading || Boolean(cancellingId)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                        >

                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />

                            Refresh

                        </button>

                    </div>

                    {/* Status Filters */}
                    <div className="mt-4 flex flex-wrap gap-2">

                        {filters.map(filter => (

                            <button
                                key={filter.value}
                                type="button"
                                aria-pressed={
                                    selectedStatus === filter.value
                                }
                                onClick={() =>
                                    setSelectedStatus(filter.value)
                                }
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
                        Your Appointments
                    </h2>

                    {!loading && !fetchError && (

                        <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">

                            {filteredBookings.length}{" "}
                            {filteredBookings.length === 1
                                ? "Booking"
                                : "Bookings"}

                        </span>

                    )}

                </div>

                {/* Loading State */}
                {loading ? (

                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white py-16">

                        <LoaderCircle
                            size={32}
                            className="animate-spin text-primary"
                        />

                        <p className="text-sm text-gray-500">
                            Loading your bookings...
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
                            className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>

                    </div>

                ) : bookings.length === 0 ? (

                    /* No Bookings */
                    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-primary">

                            <ClipboardList size={38} strokeWidth={1.5} />

                        </div>

                        <h3 className="text-xl font-bold text-gray-900">
                            No bookings yet
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                            Book your first vehicle service and manage all your appointments here.
                        </p>

                        <Link
                            to="/customer/book-service"
                            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                        >

                            <Plus size={18} />

                            Book a Service

                        </Link>

                    </div>

                ) : filteredBookings.length === 0 ? (

                    /* No Matching Results */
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
                                className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm hover:border-purple-200 hover:shadow-md transition-all duration-200"
                            >

                                {/* Booking Card Header */}
                                <div className="flex flex-wrap items-start justify-between gap-3">

                                    <div className="flex min-w-0 flex-1 items-start gap-3">

                                        <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">

                                            <Wrench size={23} />

                                        </div>

                                        <div className="min-w-0">

                                            <h3 className="break-words text-base sm:text-lg font-bold text-gray-900">

                                                {booking.service?.name ||
                                                    "Service unavailable"}

                                            </h3>

                                            <p className="mt-1 break-words text-sm text-gray-500">

                                                {booking.garage?.name ||
                                                    "Garage unavailable"}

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

                                {/* Booking Details */}
                                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-gray-100 pt-5">

                                    {/* Vehicle */}
                                    <div className="flex min-w-0 items-start gap-3">

                                        <CarFront
                                            size={19}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />

                                        <div className="min-w-0">

                                            <p className="text-xs text-gray-500">
                                                Vehicle
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-gray-800">

                                                {booking.vehicle
                                                    ? `${booking.vehicle.brand || ""} ${booking.vehicle.model || ""}`.trim() || "Vehicle unavailable"
                                                    : "Vehicle unavailable"}

                                            </p>

                                            <p className="mt-1 break-all text-xs text-gray-500">

                                                {booking.vehicle?.registrationNumber ||
                                                    "Registration unavailable"}

                                            </p>

                                        </div>

                                    </div>

                                    {/* Appointment */}
                                    <div className="flex min-w-0 items-start gap-3">

                                        <CalendarDays
                                            size={19}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />

                                        <div className="min-w-0">

                                            <p className="text-xs text-gray-500">
                                                Appointment
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-gray-800">

                                                {formatDate(
                                                    booking.appointmentDate
                                                )}

                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">

                                                {formatTime(
                                                    booking.appointmentDate
                                                )}

                                            </p>

                                        </div>

                                    </div>

                                    {/* Garage Address */}
                                    <div className="flex min-w-0 items-start gap-3 sm:col-span-2">

                                        <MapPin
                                            size={19}
                                            className="mt-0.5 shrink-0 text-primary"
                                        />

                                        <div className="min-w-0">

                                            <p className="text-xs text-gray-500">
                                                Garage Address
                                            </p>

                                            <p className="mt-1 break-words text-sm leading-relaxed text-gray-700">

                                                {booking.garage?.address ||
                                                    "Address unavailable"}

                                            </p>

                                        </div>

                                    </div>

                                </div>

                                {/* Booking Card Footer */}
                                <div className="mt-auto">

                                    <div className="mt-5 flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                                        <div className="min-w-0">

                                            <p className="text-xs text-gray-500">
                                                Service Price
                                            </p>

                                            <p className="mt-1 break-words text-xl font-bold text-primary">

                                                {formatPrice(
                                                    booking.service?.price
                                                )}

                                            </p>

                                        </div>

                                        {/* Cancel Button */}
                                        {["BOOKED", "CONFIRMED"].includes(
                                            booking.status
                                        ) && (

                                            <button
                                                type="button"
                                                disabled={Boolean(cancellingId)}
                                                onClick={() =>
                                                    handleCancelBooking(
                                                        booking._id
                                                    )
                                                }
                                                className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                                            >

                                                {cancellingId === booking._id ? (

                                                    <>
                                                        <LoaderCircle
                                                            size={17}
                                                            className="animate-spin"
                                                        />

                                                        Cancelling...
                                                    </>

                                                ) : (

                                                    <>
                                                        <CircleX size={17} />

                                                        Cancel Booking
                                                    </>

                                                )}

                                            </button>

                                        )}

                                        {/* Completed Status */}
                                        {booking.status === "COMPLETED" && (

                                            <div className="flex items-center gap-2 text-sm font-medium text-emerald-600">

                                                <CircleCheck
                                                    size={18}
                                                    className="shrink-0"
                                                />

                                                Service completed

                                            </div>

                                        )}

                                        {/* Cancelled Status */}
                                        {booking.status === "CANCELLED" && (

                                            <div className="flex items-center gap-2 text-sm font-medium text-red-500">

                                                <CircleX
                                                    size={18}
                                                    className="shrink-0"
                                                />

                                                Booking cancelled

                                            </div>

                                        )}

                                    </div>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </div>

        </DashboardLayout>
    );
};

export default MyBookings;
