
import { useEffect, useState } from "react";

import {
    ClipboardList,
    Clock3,
    CalendarCheck,
    CircleCheck,
    CircleX,
    Search,
    RefreshCw,
    Wrench,
    UserRound,
    CarFront,
    CalendarDays,
    Warehouse,
    Mail,
    Phone,
    MapPin,
    Eye,
    X,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

const BOOKINGS_PER_PAGE = 5;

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

const formatTime = value => {

    if (!value) return "Unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
};

const formatPrice = price => {

    if (price == null || !Number.isFinite(Number(price))) {
        return "Unavailable";
    }

    return Number(price).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
};

const getVehicleName = vehicle => {

    if (!vehicle) return "Vehicle unavailable";

    return [vehicle.brand, vehicle.model]
        .filter(Boolean)
        .join(" ") || "Vehicle unavailable";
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

const DetailRow = ({ label, value }) => (

    <div className="flex min-w-0 flex-col gap-1">

        <span className="text-xs text-gray-500">
            {label}
        </span>

        <span className="break-all text-sm font-medium text-gray-800">
            {value ?? "Unavailable"}
        </span>

    </div>
);

const ManageBookings = () => {

    const [admin, setAdmin] = useState(null);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");

    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [selectedBookingId, setSelectedBookingId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    // Fetch all platform bookings
    const fetchBookings = async () => {

        try {

            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/admin/bookings",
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

    // Always display the latest booking information
    const selectedBooking = bookings.find(
        booking => booking._id === selectedBookingId
    );

    // Close expanded details using Escape
    useEffect(() => {

        if (!selectedBookingId) return;

        const handleKeyDown = event => {

            if (event.key === "Escape") {
                setSelectedBookingId(null);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, [selectedBookingId]);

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
            title: "Pending Bookings",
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
        },
        {
            title: "Cancelled",
            value: bookings.filter(
                booking => booking.status === "CANCELLED"
            ).length,
            icon: CircleX,
            color: "bg-red-50 text-red-600",
            filter: "CANCELLED"
        }
    ];

    // Search and filter
    const filteredBookings = bookings.filter(booking => {

        const matchesStatus =
            selectedStatus === "ALL" ||
            booking.status === selectedStatus;

        const searchableText = [
            booking._id,
            booking.customer?.username,
            booking.customer?.email,
            booking.customer?.phone,
            booking.vehicle?.brand,
            booking.vehicle?.model,
            booking.vehicle?.registrationNumber,
            booking.service?.name,
            booking.garage?.name,
            booking.garage?.address,
            booking.status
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
        Math.ceil(filteredBookings.length / BOOKINGS_PER_PAGE)
    );

    const activePage = Math.min(
        currentPage,
        totalPages
    );

    const startIndex =
        (activePage - 1) * BOOKINGS_PER_PAGE;

    const currentBookings = filteredBookings.slice(
        startIndex,
        startIndex + BOOKINGS_PER_PAGE
    );

    // Prevent invalid page numbers
    useEffect(() => {

        setCurrentPage(previous =>
            Math.min(previous, totalPages)
        );

    }, [totalPages]);

    const handleFilter = status => {

        setSelectedStatus(status);
        setCurrentPage(1);
        setSelectedBookingId(null);
    };

    const handleSearch = event => {

        setSearchTerm(event.target.value);
        setCurrentPage(1);
        setSelectedBookingId(null);
    };

    const clearFilters = () => {

        setSearchTerm("");
        handleFilter("ALL");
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
                            Manage Bookings
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Monitor customer service appointments across the platform.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchBookings}
                        disabled={loading}
                        className={`${buttonClass} w-full sm:w-auto shrink-0 border border-gray-200 bg-white text-gray-600 hover:bg-purple-50 hover:text-primary`}
                    >

                        <RefreshCw
                            size={18}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh

                    </button>

                </div>

                {/* Booking Statistics */}
                <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 gap-3 sm:gap-4">

                    {stats.map(stat => {

                        const Icon = stat.icon;

                        return (

                            <button
                                key={stat.title}
                                type="button"
                                disabled={loading || Boolean(fetchError)}
                                aria-pressed={selectedStatus === stat.filter}
                                onClick={() => {
                                    setSearchTerm("");
                                    handleFilter(stat.filter);
                                }}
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
                <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm">

                    <div className="relative">

                        <Search
                            size={19}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            aria-label="Search bookings"
                            value={searchTerm}
                            onChange={handleSearch}
                            placeholder="Search customer, vehicle, garage or service..."
                            className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-purple-100"
                        />

                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">

                        {filters.map(filter => (

                            <button
                                key={filter.value}
                                type="button"
                                aria-pressed={selectedStatus === filter.value}
                                onClick={() =>
                                    handleFilter(filter.value)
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
                        Service Bookings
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
                            Loading service bookings...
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
                            className={`${buttonClass} mt-4 bg-primary text-white hover:bg-primary-dark`}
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
                            No bookings yet
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-gray-500">
                            Customer service appointments will appear here once bookings are created.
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
                            Try changing your search or selected booking status.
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

                    /* Booking Cards */
                    <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4 sm:gap-5">

                        {currentBookings.map(booking => {

                            const isExpanded =
                                selectedBooking?._id === booking._id;

                            const missingInformation =
                                !booking.customer ||
                                !booking.vehicle ||
                                !booking.service ||
                                !booking.garage;

                            return (

                                <article
                                    key={booking._id}
                                    className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm transition-all hover:border-purple-200 hover:shadow-md"
                                >

                                    {/* Booking Header */}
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

                                                <p className="mt-1 break-words text-xs text-gray-500">

                                                    {booking.garage?.name ||
                                                        "Garage unavailable"}

                                                </p>

                                            </div>

                                        </div>

                                        <StatusBadge
                                            status={booking.status}
                                        />

                                    </div>

                                    {/* Booking Summary */}
                                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-gray-100 pt-5">

                                        <DetailItem
                                            icon={UserRound}
                                            label="Customer"
                                            value={booking.customer?.username}
                                        />

                                        <DetailItem
                                            icon={CarFront}
                                            label="Vehicle"
                                            value={getVehicleName(booking.vehicle)}
                                        />

                                        <DetailItem
                                            icon={CalendarDays}
                                            label="Appointment Date"
                                            value={formatDate(
                                                booking.appointmentDate
                                            )}
                                        />

                                        <DetailItem
                                            icon={Clock3}
                                            label="Appointment Time"
                                            value={formatTime(
                                                booking.appointmentDate
                                            )}
                                        />

                                        <div className="sm:col-span-2">

                                            <DetailItem
                                                icon={Warehouse}
                                                label="Service Garage"
                                                value={booking.garage?.name}
                                            />

                                        </div>

                                    </div>

                                    {/* Vehicle Registration */}
                                    <div className="mt-5 rounded-xl bg-gray-50 p-3.5">

                                        <p className="text-xs font-medium text-gray-500">
                                            Vehicle Registration
                                        </p>

                                        <p className="mt-1 break-words text-sm font-bold tracking-wider text-gray-800">

                                            {booking.vehicle?.registrationNumber ||
                                                "Unavailable"}

                                        </p>

                                    </div>

                                    {/* Missing Information Warning */}
                                    {missingInformation && (

                                        <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-700">

                                            <AlertCircle
                                                size={17}
                                                className="shrink-0"
                                            />

                                            <p>
                                                Some associated booking information is unavailable.
                                            </p>

                                        </div>

                                    )}

                                    {/* Booking Footer */}
                                    <div className="mt-auto">

                                        <div className="mt-5 flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                                            <div className="min-w-0">

                                                <p className="text-xs font-medium text-gray-500">
                                                    Service Price
                                                </p>

                                                <p className="mt-1 break-words text-xl sm:text-2xl font-bold text-primary">

                                                    {formatPrice(
                                                        booking.service?.price
                                                    )}

                                                </p>

                                            </div>

                                            <button
                                                type="button"
                                                aria-expanded={isExpanded}
                                                onClick={() =>
                                                    setSelectedBookingId(
                                                        isExpanded
                                                            ? null
                                                            : booking._id
                                                    )
                                                }
                                                className={`${buttonClass} w-full sm:w-auto border border-purple-200 bg-purple-50 text-primary hover:bg-purple-100`}
                                            >

                                                <Eye size={17} />

                                                {isExpanded
                                                    ? "Hide Details"
                                                    : "View Details"}

                                            </button>

                                        </div>

                                    </div>

                                    {/* Expanded Booking Details */}
                                    {isExpanded && (

                                        <section className="mt-5 space-y-5 rounded-xl border border-purple-100 bg-purple-50/40 p-4">

                                            <div className="flex items-center justify-between gap-3">

                                                <h4 className="font-bold text-gray-900">
                                                    Booking Details
                                                </h4>

                                                <button
                                                    type="button"
                                                    aria-label="Close booking details"
                                                    onClick={() =>
                                                        setSelectedBookingId(null)
                                                    }
                                                    className="rounded-lg bg-white p-2 text-gray-500 hover:text-primary"
                                                >

                                                    <X size={18} />

                                                </button>

                                            </div>

                                            {/* Customer Information */}
                                            <div className="space-y-4">

                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    Customer Information
                                                </h5>

                                                <DetailItem
                                                    icon={UserRound}
                                                    label="Customer Name"
                                                    value={selectedBooking.customer?.username}
                                                />

                                                <DetailItem
                                                    icon={Mail}
                                                    label="Email Address"
                                                    value={selectedBooking.customer?.email}
                                                />

                                                <DetailItem
                                                    icon={Phone}
                                                    label="Phone Number"
                                                    value={selectedBooking.customer?.phone}
                                                />

                                            </div>

                                            {/* Vehicle Information */}
                                            <div className="space-y-4 border-t border-purple-100 pt-5">

                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    Vehicle Information
                                                </h5>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                                    <DetailRow
                                                        label="Brand"
                                                        value={selectedBooking.vehicle?.brand}
                                                    />

                                                    <DetailRow
                                                        label="Model"
                                                        value={selectedBooking.vehicle?.model}
                                                    />

                                                    <div className="sm:col-span-2">

                                                        <DetailRow
                                                            label="Registration Number"
                                                            value={selectedBooking.vehicle?.registrationNumber}
                                                        />

                                                    </div>

                                                </div>

                                            </div>

                                            {/* Garage Information */}
                                            <div className="space-y-4 border-t border-purple-100 pt-5">

                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    Garage Information
                                                </h5>

                                                <DetailItem
                                                    icon={Warehouse}
                                                    label="Garage Name"
                                                    value={selectedBooking.garage?.name}
                                                />

                                                <DetailItem
                                                    icon={Phone}
                                                    label="Garage Phone"
                                                    value={selectedBooking.garage?.phone}
                                                />

                                                <DetailItem
                                                    icon={MapPin}
                                                    label="Garage Address"
                                                    value={selectedBooking.garage?.address}
                                                />

                                            </div>

                                            {/* Service Information */}
                                            <div className="space-y-4 border-t border-purple-100 pt-5">

                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    Service Information
                                                </h5>

                                                <DetailItem
                                                    icon={Wrench}
                                                    label="Service Name"
                                                    value={selectedBooking.service?.name}
                                                />

                                                <DetailRow
                                                    label="Service Price"
                                                    value={formatPrice(
                                                        selectedBooking.service?.price
                                                    )}
                                                />

                                            </div>

                                            {/* Booking Information */}
                                            <div className="space-y-4 border-t border-purple-100 pt-5">

                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                    Booking Information
                                                </h5>

                                                <DetailRow
                                                    label="Booking ID"
                                                    value={selectedBooking._id}
                                                />

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                                    <DetailRow
                                                        label="Appointment Date"
                                                        value={formatDate(
                                                            selectedBooking.appointmentDate
                                                        )}
                                                    />

                                                    <DetailRow
                                                        label="Appointment Time"
                                                        value={formatTime(
                                                            selectedBooking.appointmentDate
                                                        )}
                                                    />

                                                    <DetailRow
                                                        label="Booking Created On"
                                                        value={formatDate(
                                                            selectedBooking.createdAt
                                                        )}
                                                    />

                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-3">

                                                    <span className="text-sm text-gray-500">
                                                        Current Status
                                                    </span>

                                                    <StatusBadge
                                                        status={selectedBooking.status}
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
                {!loading && !fetchError && filteredBookings.length > 0 && (

                    <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-center text-xs sm:text-sm text-gray-500">

                            Showing {startIndex + 1} to{" "}

                            {Math.min(
                                startIndex + BOOKINGS_PER_PAGE,
                                filteredBookings.length
                            )}{" "}

                            of {filteredBookings.length} bookings

                        </p>

                        <div className="flex items-center justify-center gap-2 sm:gap-3">

                            <button
                                type="button"
                                aria-label="Previous page"
                                disabled={activePage <= 1}
                                onClick={() => {
                                    setCurrentPage(activePage - 1);
                                    setSelectedBookingId(null);
                                }}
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
                                onClick={() => {
                                    setCurrentPage(activePage + 1);
                                    setSelectedBookingId(null);
                                }}
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-purple-50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                            >

                                <ChevronRight size={20} />

                            </button>

                        </div>

                    </div>

                )}

                {/* Footer */}
                <p className="pb-2 text-center text-xs text-gray-400">
                    AutoCare · Booking Administration
                </p>

            </div>

        </DashboardLayout>
    );
};

export default ManageBookings;
