
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Users,
    Warehouse,
    CalendarDays,
    Clock3,
    ShieldCheck,
    ArrowRight,
    ArrowUpRight,
    ClipboardList,
    RefreshCw,
    AlertCircle,
    UserRound,
    Wrench
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

// Reusable progress bar component
const ProgressRow = ({ label, value, total, color }) => {

    const percentage = total > 0
        ? Math.min((value / total) * 100, 100)
        : 0;

    return (

        <div className="space-y-2">

            <div className="flex items-center justify-between gap-3">

                <span className="text-sm font-medium text-gray-600">
                    {label}
                </span>

                <span className="text-sm font-bold text-gray-900">
                    {value.toLocaleString("en-IN")}
                </span>

            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">

                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                        width: `${percentage}%`,
                        backgroundColor: color
                    }}
                />

            </div>

        </div>

    );
};

// Reusable booking distribution chart
const BookingChart = ({ data }) => {

    const total = data.reduce(
        (sum, item) => sum + item.value,
        0
    );

    let currentAngle = 0;

    const gradient = total > 0
        ? `conic-gradient(${
            data.map(item => {

                const start = currentAngle;

                currentAngle +=
                    (item.value / total) * 360;

                return `${item.color} ${start}deg ${currentAngle}deg`;

            }).join(", ")
        })`
        : "#F3F4F6";

    return (

        <div className="flex flex-col items-center gap-6">

            {/* Donut Chart */}
            <div
                role="img"
                aria-label={`Booking distribution: ${data.map(
                    item => `${item.label}: ${item.value}`
                ).join(", ")}`}
                className="relative flex aspect-square w-44 max-w-full items-center justify-center rounded-full sm:w-48"
                style={{ background: gradient }}
            >

                <div className="flex h-[76%] w-[76%] flex-col items-center justify-center rounded-full bg-white">

                    <p className="text-3xl font-bold text-gray-900">
                        {total.toLocaleString("en-IN")}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        Total Bookings
                    </p>

                </div>

            </div>

            {/* Chart Legend */}
            <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-4">

                {data.map(item => (

                    <div
                        key={item.label}
                        className="flex min-w-0 items-center gap-2.5"
                    >

                        <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{
                                backgroundColor: item.color
                            }}
                        />

                        <span className="min-w-0 flex-1 text-sm text-gray-600">
                            {item.label}
                        </span>

                        <span className="text-sm font-bold text-gray-900">
                            {item.value}
                        </span>

                    </div>

                ))}

            </div>

        </div>

    );
};

const AdminDashboard = () => {

    const [user, setUser] = useState(null);
    const [stats, setStats] = useState({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState(null);

    // Fetch dashboard statistics
    const fetchStats = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await api.get(
                "/admin/dashboard-stats",
                getConfig()
            );

            if (!response.data.stats) {
                throw new Error("Dashboard statistics unavailable.");
            }

            setStats(response.data.stats);
            setLastUpdated(new Date());

        } catch (err) {

            console.error(
                "Error fetching dashboard stats:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load platform statistics."
            );

        } finally {
            setLoading(false);
        }
    };

    // Fetch admin information
    useEffect(() => {

        fetchStats();

        const fetchUser = async () => {

            try {

                const response = await api.get(
                    "/auth/getMe",
                    getConfig()
                );

                setUser(response.data.user);

            } catch (err) {

                console.error(
                    "Error fetching admin information:",
                    err
                );
            }
        };

        fetchUser();

    }, []);

    // Safely read numeric statistics
    const getCount = (key) => {

        const value = Number(stats[key] ?? 0);

        return Number.isFinite(value) && value >= 0
            ? value
            : 0;
    };

    const pendingGarages = getCount("pendingGarages");

    // Main dashboard statistics
    const dashboardStats = [
        {
            title: "Total Users",
            value: getCount("totalUsers"),
            icon: Users,
            color: "bg-purple-50 text-primary",
            path: "/admin/users",
            description: "Registered platform accounts"
        },
        {
            title: "Total Garages",
            value: getCount("totalGarages"),
            icon: Warehouse,
            color: "bg-blue-50 text-blue-600",
            path: "/admin/garages",
            description: "Registered garages"
        },
        {
            title: "Total Bookings",
            value: getCount("totalBookings"),
            icon: CalendarDays,
            color: "bg-emerald-50 text-emerald-600",
            path: "/admin/bookings",
            description: "All service appointments"
        },
        {
            title: "Pending Garages",
            value: pendingGarages,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
            path: "/admin/garages",
            description: "Awaiting admin approval"
        }
    ];

    // Booking status distribution
    const bookingDistribution = [
        {
            label: "Completed",
            value: getCount("completedBookings"),
            color: "#10B981"
        },
        {
            label: "Confirmed",
            value: getCount("confirmedBookings"),
            color: "#3B82F6"
        },
        {
            label: "Pending",
            value: getCount("bookedBookings"),
            color: "#F59E0B"
        },
        {
            label: "Cancelled",
            value: getCount("cancelledBookings"),
            color: "#EF4444"
        }
    ];

    // Garage status distribution
    const garageDistribution = [
        {
            label: "Approved",
            value: getCount("approvedGarages"),
            color: "#10B981"
        },
        {
            label: "Pending",
            value: pendingGarages,
            color: "#F59E0B"
        },
        {
            label: "Rejected",
            value: getCount("rejectedGarages"),
            color: "#EF4444"
        },
        {
            label: "Suspended",
            value: getCount("suspendedGarages"),
            color: "#64748B"
        }
    ];

    // User distribution
    const userDistribution = [
        {
            title: "Customers",
            value: getCount("totalCustomers"),
            icon: UserRound,
            color: "bg-purple-50 text-primary"
        },
        {
            title: "Garage Managers",
            value: getCount("totalGarageManagers"),
            icon: Wrench,
            color: "bg-blue-50 text-blue-600"
        }
    ];

    // Management navigation
    const managementSections = [
        {
            title: "Manage Garages",
            description:
                "Review registrations, approve requests, reject or suspend garages.",
            icon: Warehouse,
            color: "bg-blue-50 text-blue-600",
            path: "/admin/garages"
        },
        {
            title: "Manage Users",
            description:
                "View customers and garage managers and manage their accounts.",
            icon: Users,
            color: "bg-purple-50 text-primary",
            path: "/admin/users"
        },
        {
            title: "Manage Bookings",
            description:
                "Monitor customer appointments and track service booking statuses.",
            icon: ClipboardList,
            color: "bg-emerald-50 text-emerald-600",
            path: "/admin/bookings"
        }
    ];

    return (

        <DashboardLayout role="admin" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            Admin Dashboard
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Monitor and manage your entire AutoCare platform.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchStats}
                        disabled={loading}
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-purple-50 hover:text-primary disabled:opacity-50"
                    >

                        <RefreshCw
                            size={18}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh

                    </button>

                </div>

                {/* Welcome Banner */}
                <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-purple-700 to-purple-500 p-5 sm:p-8 text-white">

                    {/* Decorative Circles */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10"
                    />

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-28 right-16 h-64 w-64 rounded-full bg-white/5"
                    />

                    <div className="relative flex items-center justify-between gap-5">

                        <div className="min-w-0">

                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">

                                <ShieldCheck size={15} />

                                Platform Administration

                            </div>

                            <h2 className="break-words text-xl sm:text-3xl font-bold">

                                Welcome back, {user?.username || "Admin"}!

                            </h2>

                            <p className="mt-3 max-w-xl text-sm leading-relaxed text-purple-100">

                                {loading
                                    ? "Loading your platform overview..."
                                    : error
                                        ? "Manage your platform using the sections below."
                                        : pendingGarages > 0
                                            ? `You have ${pendingGarages} garage registration ${pendingGarages === 1 ? "request" : "requests"} awaiting review.`
                                            : "There are currently no garage registration requests awaiting review."}

                            </p>

                            <Link
                                to="/admin/garages"
                                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-purple-700 hover:bg-purple-50"
                            >

                                {pendingGarages > 0 && !error && !loading
                                    ? "Review Garages"
                                    : "Manage Garages"}

                                <ArrowRight size={17} />

                            </Link>

                        </div>

                        <ShieldCheck
                            size={112}
                            strokeWidth={1.2}
                            className="hidden shrink-0 text-white/30 md:block"
                        />

                    </div>

                </section>

                {/* Error Message */}
                {error && (

                    <div
                        role="alert"
                        className="flex flex-col gap-4 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center"
                    >

                        <div className="flex min-w-0 flex-1 items-start gap-3">

                            <AlertCircle
                                size={20}
                                className="shrink-0 text-red-600"
                            />

                            <p className="min-w-0 break-words text-sm text-red-700">
                                {error}
                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={fetchStats}
                            className="shrink-0 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
                        >
                            Try Again
                        </button>

                    </div>

                )}

                {/* Platform Overview */}
                <section>

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

                        <h2 className="text-lg font-bold text-gray-900">
                            Platform Overview
                        </h2>

                        {lastUpdated && !loading && !error && (

                            <p className="text-xs text-gray-400">

                                Updated at {lastUpdated.toLocaleTimeString(
                                    "en-IN",
                                    {
                                        hour: "numeric",
                                        minute: "2-digit",
                                        hour12: true
                                    }
                                )}

                            </p>

                        )}

                    </div>

                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

                        {dashboardStats.map(item => {

                            const Icon = item.icon;

                            return (

                                <Link
                                    key={item.title}
                                    to={item.path}
                                    className="group min-w-0 rounded-2xl border border-gray-200 bg-white p-3 sm:p-5 shadow-sm hover:border-purple-200 hover:shadow-md transition-all"
                                >

                                    <div className="flex items-start justify-between gap-2">

                                        <div className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}>

                                            <Icon size={23} />

                                        </div>

                                        <ArrowUpRight
                                            size={18}
                                            className="shrink-0 text-gray-400 group-hover:text-primary"
                                        />

                                    </div>

                                    <p className="mt-4 text-xs sm:text-sm font-medium text-gray-500">

                                        {item.title}

                                    </p>

                                    {loading ? (

                                        <div className="mt-2 h-8 w-16 max-w-full animate-pulse rounded-lg bg-gray-100" />

                                    ) : (

                                        <p className="mt-1 break-words text-2xl sm:text-3xl font-bold text-gray-900">

                                            {error
                                                ? "N/A"
                                                : item.value.toLocaleString("en-IN")}

                                        </p>

                                    )}

                                    <p className="mt-2 hidden text-xs leading-relaxed text-gray-400 sm:block">

                                        {item.description}

                                    </p>

                                </Link>

                            );
                        })}

                    </div>

                </section>

                {/* Platform Analytics */}
                <section>

                    <div className="mb-4">

                        <h2 className="text-lg font-bold text-gray-900">
                            Platform Analytics
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Monitor booking activity and garage registrations.
                        </p>

                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5">

                        {/* Booking Overview */}
                        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">

                                <div>

                                    <h3 className="font-bold text-gray-900">
                                        Booking Overview
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Distribution by booking status
                                    </p>

                                </div>

                                <Link
                                    to="/admin/bookings"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                >

                                    View All

                                    <ArrowUpRight size={14} />

                                </Link>

                            </div>

                            {loading ? (

                                <div className="flex flex-col items-center gap-5 py-4">

                                    <div className="h-44 w-44 max-w-full animate-pulse rounded-full border-16 border-gray-100" />

                                    <div className="h-10 w-full animate-pulse rounded-lg bg-gray-100" />

                                </div>

                            ) : error ? (

                                <p className="py-16 text-center text-sm text-gray-500">
                                    Booking analytics unavailable.
                                </p>

                            ) : (

                                <BookingChart
                                    data={bookingDistribution}
                                />

                            )}

                        </div>

                        {/* Garage Overview */}
                        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">

                                <div>

                                    <h3 className="font-bold text-gray-900">
                                        Garage Overview
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Distribution by garage status
                                    </p>

                                </div>

                                <Link
                                    to="/admin/garages"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                >

                                    View All

                                    <ArrowUpRight size={14} />

                                </Link>

                            </div>

                            {loading ? (

                                <div className="space-y-6">

                                    {Array.from({ length: 4 }).map((_, index) => (

                                        <div
                                            key={index}
                                            className="h-10 animate-pulse rounded-lg bg-gray-100"
                                        />

                                    ))}

                                </div>

                            ) : error ? (

                                <p className="py-16 text-center text-sm text-gray-500">
                                    Garage analytics unavailable.
                                </p>

                            ) : (

                                <>

                                    <div className="mb-6 rounded-xl bg-purple-50 p-4">

                                        <p className="text-xs font-medium text-gray-500">
                                            Total Registered Garages
                                        </p>

                                        <p className="mt-1 text-3xl font-bold text-primary">

                                            {getCount("totalGarages")}

                                        </p>

                                    </div>

                                    <div className="space-y-5">

                                        {garageDistribution.map(item => (

                                            <ProgressRow
                                                key={item.label}
                                                label={item.label}
                                                value={item.value}
                                                total={getCount("totalGarages")}
                                                color={item.color}
                                            />

                                        ))}

                                    </div>

                                </>

                            )}

                        </div>

                    </div>

                </section>

                {/* User Overview */}
                <section>

                    <h2 className="mb-4 text-lg font-bold text-gray-900">
                        User Overview
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        {userDistribution.map(item => {

                            const Icon = item.icon;

                            return (

                                <Link
                                    key={item.title}
                                    to="/admin/users"
                                    className="group flex min-w-0 items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm hover:border-purple-200 transition-colors"
                                >

                                    <div className={`flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-xl ${item.color}`}>

                                        <Icon size={26} />

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <p className="text-sm font-medium text-gray-500">

                                            {item.title}

                                        </p>

                                        {loading ? (

                                            <div className="mt-2 h-7 w-12 animate-pulse rounded-lg bg-gray-100" />

                                        ) : (

                                            <p className="mt-1 break-words text-2xl font-bold text-gray-900">

                                                {error
                                                    ? "N/A"
                                                    : item.value.toLocaleString("en-IN")}

                                            </p>

                                        )}

                                    </div>

                                    <ArrowUpRight
                                        size={19}
                                        className="shrink-0 text-gray-400 group-hover:text-primary"
                                    />

                                </Link>

                            );
                        })}

                    </div>

                </section>

                {/* Management Sections */}
                <section>

                    <div className="mb-4">

                        <h2 className="text-lg font-bold text-gray-900">
                            Management Sections
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Access platform administration tools.
                        </p>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">

                        {managementSections.map(section => {

                            const Icon = section.icon;

                            return (

                                <Link
                                    key={section.path}
                                    to={section.path}
                                    className="group flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm hover:border-purple-200 hover:shadow-md transition-all"
                                >

                                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${section.color}`}>

                                        <Icon size={28} />

                                    </div>

                                    <h3 className="mt-5 text-lg font-bold text-gray-900">

                                        {section.title}

                                    </h3>

                                    <p className="mb-5 mt-2 text-sm leading-relaxed text-gray-500">

                                        {section.description}

                                    </p>

                                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-gray-100 pt-4">

                                        <span className="text-sm font-semibold text-primary">
                                            Open Section
                                        </span>

                                        <ArrowRight
                                            size={19}
                                            className="shrink-0 text-primary transition-transform group-hover:translate-x-1"
                                        />

                                    </div>

                                </Link>

                            );
                        })}

                    </div>

                </section>

                {/* Footer */}
                <p className="pb-2 text-center text-xs text-gray-400">
                    AutoCare · Administration Panel
                </p>

            </div>

        </DashboardLayout>
    );
};

export default AdminDashboard;
