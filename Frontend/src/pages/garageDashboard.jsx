
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Warehouse,
    Wrench,
    Clock3,
    CalendarCheck,
    CircleCheck,
    CalendarDays,
    ClipboardList,
    ArrowUpRight,
    ArrowRight,
    MapPin,
    Plus,
    LoaderCircle,
    AlertCircle,
    RefreshCw,
    ShieldCheck,
    Phone
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

const bookingStatusStyles = {
    BOOKED: "bg-amber-100 text-amber-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
    CANCELLED: "bg-red-100 text-red-700"
};

const garageStatusStyles = {
    PENDING: "bg-amber-100 text-amber-700",
    APPROVED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-red-100 text-red-700",
    SUSPENDED: "bg-red-100 text-red-700"
};

const GarageDashboard = () => {

    const [user, setUser] = useState(null);
    const [garage, setGarage] = useState(null);
    const [services, setServices] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [garageError, setGarageError] = useState("");
    const [dataError, setDataError] = useState("");

    // Fetch dashboard information
    const fetchDashboardData = async () => {

        setLoading(true);
        setGarageError("");
        setDataError("");

        try {

            const config = getConfig();

            // Fetch user and garage information independently
            const [userResult, garageResult] =
                await Promise.allSettled([
                    api.get("/auth/getMe", config),
                    api.get("/garage/getGarage", config)
                ]);

            if (userResult.status === "fulfilled") {
                setUser(userResult.value.data.user);
            } else {
                console.error(
                    "Unable to fetch user:",
                    userResult.reason
                );
            }

            if (garageResult.status === "rejected") {

                setGarage(null);
                setServices([]);
                setBookings([]);

                if (garageResult.reason.response?.status !== 404) {

                    setGarageError(
                        garageResult.reason.response?.data?.message ||
                        "Unable to load garage information."
                    );
                }

                return;
            }

            const garageData =
                garageResult.value.data.garage;

            setGarage(garageData || null);

            if (!garageData) {

                setServices([]);
                setBookings([]);
                return;
            }

            // Fetch services and bookings
            const [serviceResult, bookingResult] =
                await Promise.allSettled([
                    api.get("/service/getServices", config),
                    api.get("/booking/garageBookings", config)
                ]);

            const errors = [];

            if (serviceResult.status === "fulfilled") {

                setServices(
                    serviceResult.value.data.services || []
                );

            } else {

                setServices([]);
                errors.push("Unable to load services.");
            }

            if (bookingResult.status === "fulfilled") {

                setBookings(
                    bookingResult.value.data.bookings || []
                );

            } else {

                setBookings([]);
                errors.push("Unable to load bookings.");
            }

            setDataError(errors.join(" "));

        } catch (err) {

            console.error("Dashboard error:", err);

            setDataError(
                err.response?.data?.message ||
                "Unable to load dashboard information."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Calculate dashboard statistics
    const totalServices = services.length;

    const totalBookings = bookings.length;

    const pendingBookings = bookings.filter(
        booking => booking.status === "BOOKED"
    ).length;

    const confirmedBookings = bookings.filter(
        booking => booking.status === "CONFIRMED"
    ).length;

    const completedBookings = bookings.filter(
        booking => booking.status === "COMPLETED"
    ).length;

    const cancelledBookings = bookings.filter(
        booking => booking.status === "CANCELLED"
    ).length;

    const stats = [
        {
            title: "Total Services",
            value: totalServices,
            icon: Wrench,
            color: "bg-purple-50 text-primary",
            description: "Registered services",
            path: "/garage/services"
        },
        {
            title: "Pending Bookings",
            value: pendingBookings,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
            description: "Awaiting confirmation",
            path: "/garage/bookings"
        },
        {
            title: "Confirmed Bookings",
            value: confirmedBookings,
            icon: CalendarCheck,
            color: "bg-blue-50 text-blue-600",
            description: "Upcoming or active appointments",
            path: "/garage/bookings"
        },
        {
            title: "Completed Bookings",
            value: completedBookings,
            icon: CircleCheck,
            color: "bg-emerald-50 text-emerald-600",
            description: "Successfully completed",
            path: "/garage/bookings"
        }
    ];

    // Booking analytics data
    const analytics = [
        {
            label: "Completed",
            value: completedBookings,
            color: "#10B981"
        },
        {
            label: "Confirmed",
            value: confirmedBookings,
            color: "#3B82F6"
        },
        {
            label: "Booked",
            value: pendingBookings,
            color: "#F59E0B"
        },
        {
            label: "Cancelled",
            value: cancelledBookings,
            color: "#EF4444"
        }
    ];

    // Generate donut chart gradient
    const getChartGradient = () => {

        if (totalBookings === 0) {
            return "#F1F5F9";
        }

        let currentAngle = 0;

        const segments = analytics
            .filter(item => item.value > 0)
            .map(item => {

                const startAngle = currentAngle;

                const angle =
                    (item.value / totalBookings) * 360;

                currentAngle += angle;

                return `${item.color} ${startAngle}deg ${currentAngle}deg`;
            });

        if (currentAngle < 359.999) {
            segments.push(
                `#E2E8F0 ${currentAngle}deg 360deg`
            );
        }

        return `conic-gradient(${segments.join(", ")})`;
    };

    // Latest bookings by creation date
    const recentBookings = [...bookings]
        .sort(
            (a, b) =>
                new Date(b.createdAt || 0).getTime() -
                new Date(a.createdAt || 0).getTime()
        )
        .slice(0, 5);

    const quickActions = [
        {
            title: "My Garage",
            description: "Manage your garage information.",
            icon: Warehouse,
            path: "/garage/profile"
        },
        {
            title: "Manage Services",
            description: "Add and update available services.",
            icon: Wrench,
            path: "/garage/services"
        },
        {
            title: "Manage Bookings",
            description: "Review customer appointments.",
            icon: CalendarDays,
            path: "/garage/bookings"
        }
    ];

    const formatDate = (value) => {

        if (!value) return "Date unavailable";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });
    };

    const getInitials = (name) => {

        return name
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("") || "U";
    };

    const garageMessages = {
        PENDING: "Your garage is awaiting administrator approval.",
        APPROVED: "Your garage is approved and available for customer bookings.",
        REJECTED: "Your garage registration has been rejected.",
        SUSPENDED: "Your garage is currently suspended from receiving new bookings."
    };

    return (

        <DashboardLayout role="garageManager" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            Garage Overview
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Manage your garage, services and customer appointments.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchDashboardData}
                        disabled={loading}
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-purple-50 hover:text-primary disabled:opacity-50"
                    >

                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh Dashboard

                    </button>

                </div>

                {/* Garage Error */}
                {garageError && (

                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >

                        <AlertCircle
                            size={20}
                            className="shrink-0"
                        />

                        <p className="min-w-0 break-words">
                            {garageError}
                        </p>

                    </div>

                )}

                {/* Dashboard Data Error */}
                {dataError && (

                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"
                    >

                        <AlertCircle
                            size={20}
                            className="shrink-0"
                        />

                        <p className="min-w-0 break-words">
                            {dataError} Please refresh the dashboard.
                        </p>

                    </div>

                )}

                {/* Garage Overview */}
                {loading ? (

                    <div className="flex items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white p-10">

                        <LoaderCircle
                            size={24}
                            className="animate-spin text-primary"
                        />

                        <p className="text-sm text-gray-500">
                            Loading garage information...
                        </p>

                    </div>

                ) : garage ? (

                    <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">

                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-primary">

                                <Warehouse size={32} />

                            </div>

                            <div className="min-w-0 flex-1">

                                <p className="text-xs font-medium text-gray-500">
                                    Your Garage
                                </p>

                                <div className="mt-1 flex flex-wrap items-center gap-2">

                                    <h2 className="min-w-0 break-words text-xl sm:text-2xl font-bold text-gray-900">
                                        {garage.name}
                                    </h2>

                                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                        garageStatusStyles[garage.status] ||
                                        "bg-gray-100 text-gray-600"
                                    }`}>

                                        {garage.status || "UNKNOWN"}

                                    </span>

                                </div>

                                <div className="mt-3 flex items-start gap-2 text-sm text-gray-500">

                                    <MapPin
                                        size={17}
                                        className="mt-0.5 shrink-0"
                                    />

                                    <p className="min-w-0 break-words">
                                        {garage.address || "Address unavailable"}
                                    </p>

                                </div>

                                {garage.phone && (

                                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">

                                        <Phone size={16} />

                                        {garage.phone}

                                    </div>

                                )}

                            </div>

                            <Link
                                to="/garage/profile"
                                className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-50 px-4 py-3 text-sm font-semibold text-primary hover:bg-purple-100"
                            >

                                View Garage

                                <ArrowUpRight size={17} />

                            </Link>

                        </div>

                        {/* Garage Status Information */}
                        <div className={`mt-5 flex items-start gap-2 rounded-xl p-3 text-xs sm:text-sm ${
                            garage.status === "APPROVED"
                                ? "bg-emerald-50 text-emerald-700"
                                : garage.status === "PENDING"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                        }`}>

                            {garage.status === "APPROVED" ? (

                                <ShieldCheck
                                    size={18}
                                    className="shrink-0"
                                />

                            ) : (

                                <AlertCircle
                                    size={18}
                                    className="shrink-0"
                                />

                            )}

                            <p className="min-w-0 break-words">

                                {garageMessages[garage.status] ||
                                    "Garage status is unavailable."}

                            </p>

                        </div>

                    </section>

                ) : !garageError ? (

                    /* No Garage Registered */
                    <section className="rounded-2xl border border-purple-100 bg-purple-50 p-5 sm:p-8">

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-primary">

                                <Warehouse size={32} />

                            </div>

                            <div className="min-w-0 flex-1">

                                <h2 className="text-xl font-bold text-gray-900">
                                    Set up your garage
                                </h2>

                                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                    Register your garage to start adding services and receiving customer bookings after approval.
                                </p>

                            </div>

                            <Link
                                to="/garage/profile"
                                className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                            >

                                <Plus size={18} />

                                Register Garage

                            </Link>

                        </div>

                    </section>

                ) : null}

                {/* Dashboard Statistics */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

                    {stats.map(stat => {

                        const Icon = stat.icon;

                        return (

                            <Link
                                key={stat.title}
                                to={stat.path}
                                className="group min-w-0 rounded-2xl border border-gray-200 bg-white p-3 sm:p-5 shadow-sm hover:border-purple-200 hover:shadow-md transition-all duration-200"
                            >

                                <div className="flex items-center justify-between gap-2">

                                    <div className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}>

                                        <Icon size={22} />

                                    </div>

                                    <ArrowUpRight
                                        size={17}
                                        className="shrink-0 text-gray-400 group-hover:text-primary"
                                    />

                                </div>

                                {loading ? (

                                    <div className="mt-4 h-8 w-12 animate-pulse rounded-lg bg-gray-100" />

                                ) : (

                                    <p className="mt-4 text-2xl sm:text-3xl font-bold text-gray-900">

                                        {dataError || garageError
                                            ? "N/A"
                                            : stat.value}

                                    </p>

                                )}

                                <h3 className="mt-1 break-words text-xs sm:text-sm font-semibold text-gray-700">

                                    {stat.title}

                                </h3>

                                <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-gray-400">

                                    {stat.description}

                                </p>

                            </Link>

                        );
                    })}

                </div>

                {/* Bookings and Analytics */}
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 sm:gap-6 items-start">

                    {/* Recent Bookings */}
                    <section className="min-w-0 xl:col-span-3 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">

                            <div className="min-w-0">

                                <h2 className="text-lg font-bold text-gray-900">
                                    Recent Bookings
                                </h2>

                                <p className="mt-1 text-xs sm:text-sm text-gray-500">
                                    Latest customer appointments.
                                </p>

                            </div>

                            <Link
                                to="/garage/bookings"
                                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:underline"
                            >

                                View All

                                <ArrowRight size={16} />

                            </Link>

                        </div>

                        {loading ? (

                            <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">

                                <LoaderCircle
                                    size={22}
                                    className="animate-spin text-primary"
                                />

                                Loading bookings...

                            </div>

                        ) : dataError || garageError ? (

                            <p className="py-10 text-center text-sm text-gray-500">
                                Booking information is currently unavailable.
                            </p>

                        ) : recentBookings.length === 0 ? (

                            <div className="flex flex-col items-center py-12 text-center">

                                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-50 text-primary">

                                    <ClipboardList size={30} />

                                </div>

                                <h3 className="font-semibold text-gray-800">
                                    No bookings yet
                                </h3>

                                <p className="mt-2 max-w-xs text-xs sm:text-sm leading-relaxed text-gray-500">
                                    Customer appointments will appear here when your garage receives bookings.
                                </p>

                            </div>

                        ) : (

                            <div className="divide-y divide-gray-100">

                                {recentBookings.map(booking => (

                                    <article
                                        key={booking._id}
                                        className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                                    >

                                        <div className="flex min-w-0 flex-1 items-start gap-3">

                                            {/* Customer Avatar */}
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-primary">

                                                {getInitials(
                                                    booking.customer?.username
                                                )}

                                            </div>

                                            <div className="min-w-0 flex-1">

                                                <h3 className="break-words text-sm font-semibold text-gray-900">

                                                    {booking.customer?.username ||
                                                        "Customer unavailable"}

                                                </h3>

                                                <p className="mt-1 break-words text-xs text-gray-500">

                                                    {booking.vehicle
                                                        ? `${booking.vehicle.brand || ""} ${booking.vehicle.model || ""}`.trim()
                                                        : "Vehicle unavailable"}

                                                </p>

                                                <p className="mt-1 break-words text-xs font-medium text-gray-600">

                                                    {booking.service?.name ||
                                                        "Service unavailable"}

                                                </p>

                                                <p className="mt-2 break-words text-[11px] text-gray-400">

                                                    {formatDate(
                                                        booking.appointmentDate
                                                    )}

                                                </p>

                                            </div>

                                        </div>

                                        <div className="pl-13 sm:pl-0">

                                            <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] sm:text-xs font-semibold ${
                                                bookingStatusStyles[booking.status] ||
                                                "bg-gray-100 text-gray-600"
                                            }`}>

                                                {booking.status || "UNKNOWN"}

                                            </span>

                                        </div>

                                    </article>

                                ))}

                            </div>

                        )}

                    </section>

                    {/* Booking Analytics */}
                    <section className="min-w-0 xl:col-span-2 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                        <h2 className="text-lg font-bold text-gray-900">
                            Booking Analytics
                        </h2>

                        <p className="mt-1 text-xs sm:text-sm text-gray-500">
                            All-time booking status distribution.
                        </p>

                        {loading ? (

                            <div className="flex items-center justify-center py-16">

                                <LoaderCircle
                                    size={28}
                                    className="animate-spin text-primary"
                                />

                            </div>

                        ) : dataError || garageError ? (

                            <p className="py-16 text-center text-sm text-gray-500">
                                Analytics unavailable.
                            </p>

                        ) : (

                            <>

                                {/* Donut Chart */}
                                <div className="my-7 flex justify-center">

                                    <div
                                        role="img"
                                        aria-label={`Total bookings: ${totalBookings}. Completed: ${completedBookings}. Confirmed: ${confirmedBookings}. Booked: ${pendingBookings}. Cancelled: ${cancelledBookings}.`}
                                        className="relative aspect-square w-full max-w-48 rounded-full"
                                        style={{
                                            background: getChartGradient()
                                        }}
                                    >

                                        <div className="absolute inset-[13%] flex flex-col items-center justify-center rounded-full bg-white">

                                            <span className="text-3xl font-bold text-gray-900">

                                                {totalBookings}

                                            </span>

                                            <span className="mt-1 text-xs text-gray-500">

                                                Total Bookings

                                            </span>

                                        </div>

                                    </div>

                                </div>

                                {/* Chart Legend */}
                                <div className="space-y-4">

                                    {analytics.map(item => (

                                        <div
                                            key={item.label}
                                            className="flex items-center justify-between gap-3"
                                        >

                                            <div className="flex min-w-0 items-center gap-2">

                                                <span
                                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                                    style={{
                                                        backgroundColor: item.color
                                                    }}
                                                />

                                                <span className="text-sm text-gray-600">

                                                    {item.label}

                                                </span>

                                            </div>

                                            <div className="flex shrink-0 items-center gap-3">

                                                <span className="text-sm font-semibold text-gray-900">

                                                    {item.value}

                                                </span>

                                                <span className="w-10 text-right text-xs text-gray-400">

                                                    {totalBookings > 0
                                                        ? Math.round(
                                                            (item.value / totalBookings) * 100
                                                        )
                                                        : 0}%

                                                </span>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                                {/* Completion Rate */}
                                <div className="mt-6 rounded-xl bg-purple-50 p-4">

                                    <div className="flex items-center justify-between gap-2">

                                        <span className="text-xs font-medium text-gray-600">

                                            Completion Rate

                                        </span>

                                        <span className="text-sm font-bold text-primary">

                                            {totalBookings > 0
                                                ? Math.round(
                                                    (completedBookings / totalBookings) * 100
                                                )
                                                : 0}%

                                        </span>

                                    </div>

                                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-purple-100">

                                        <div
                                            className="h-full rounded-full bg-primary transition-all duration-500"
                                            style={{
                                                width: `${
                                                    totalBookings > 0
                                                        ? (completedBookings / totalBookings) * 100
                                                        : 0
                                                }%`
                                            }}
                                        />

                                    </div>

                                </div>

                            </>

                        )}

                    </section>

                </div>

                {/* Quick Actions */}
                <section>

                    <h2 className="mb-4 text-lg font-bold text-gray-900">
                        Quick Actions
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

                        {quickActions.map(action => {

                            const Icon = action.icon;

                            return (

                                <Link
                                    key={action.title}
                                    to={action.path}
                                    className="group flex min-w-0 items-start gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm hover:border-purple-200 hover:shadow-md transition-all duration-200"
                                >

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">

                                        <Icon size={24} />

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <h3 className="text-sm font-bold text-gray-900 group-hover:text-primary">

                                            {action.title}

                                        </h3>

                                        <p className="mt-1 text-xs leading-relaxed text-gray-500">

                                            {action.description}

                                        </p>

                                    </div>

                                    <ArrowUpRight
                                        size={18}
                                        className="shrink-0 text-gray-400 group-hover:text-primary"
                                    />

                                </Link>

                            );
                        })}

                    </div>

                </section>

                {/* Footer */}
                <p className="pb-2 text-center text-xs text-gray-400">
                    AutoCare · Garage Management System
                </p>

            </div>

        </DashboardLayout>
    );
};

export default GarageDashboard;
