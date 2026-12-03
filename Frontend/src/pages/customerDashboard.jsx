
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import {
    Car,
    CalendarDays,
    Clock3,
    CircleCheck,
    Plus,
    ArrowUpRight,
    ArrowRight,
    Wrench,
    CalendarPlus,
    ClipboardList,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const CustomerDashboard = () => {

    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("accessToken");

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const [userResponse, bookingResponse, vehicleResponse] =
                await Promise.all([
                    api.get("/auth/getMe", config),
                    api.get("/booking/myBookings", config),
                    api.get("/vehicle/getVehicles", config)
                ]);

            setUser(userResponse.data.user);
            setBookings(bookingResponse.data.bookings || []);
            setVehicles(vehicleResponse.data.vehicles || []);

        } catch (err) {
            console.error("Dashboard error:", err);
            setError("Unable to load dashboard data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const totalBookings = bookings.length;

    const pendingBookings = bookings.filter(
        booking => booking.status === "BOOKED"
    ).length;

    const completedBookings = bookings.filter(
        booking => booking.status === "COMPLETED"
    ).length;

    const stats = [
        {
            title: "My Vehicles",
            value: vehicles.length,
            icon: Car,
            color: "text-purple-600",
            background: "bg-purple-50",
            path: "/customer/my-vehicles"
        },
        {
            title: "Total Bookings",
            value: totalBookings,
            icon: CalendarDays,
            color: "text-blue-600",
            background: "bg-blue-50",
            path: "/customer/my-bookings"
        },
        {
            title: "Pending Bookings",
            value: pendingBookings,
            icon: Clock3,
            color: "text-amber-600",
            background: "bg-amber-50",
            path: "/customer/my-bookings"
        },
        {
            title: "Completed Services",
            value: completedBookings,
            icon: CircleCheck,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            path: "/customer/my-bookings"
        }
    ];

    const quickActions = [
        {
            title: "Add a Vehicle",
            description: "Register and manage your vehicles",
            icon: Car,
            color: "text-purple-600",
            background: "bg-purple-50",
            path: "/customer/my-vehicles"
        },
        {
            title: "Book a Service",
            description: "Schedule your next vehicle service",
            icon: CalendarPlus,
            color: "text-blue-600",
            background: "bg-blue-50",
            path: "/customer/book-service"
        },
        {
            title: "Track Bookings",
            description: "View your service appointments",
            icon: ClipboardList,
            color: "text-emerald-600",
            background: "bg-emerald-50",
            path: "/customer/my-bookings"
        }
    ];

    const statusStyles = {
        BOOKED: "bg-amber-50 text-amber-700 border-amber-200",
        CONFIRMED: "bg-blue-50 text-blue-700 border-blue-200",
        COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
        CANCELLED: "bg-red-50 text-red-700 border-red-200"
    };

    return (
        <DashboardLayout role="customer" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            Overview
                        </h2>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Manage your vehicles and service appointments.
                        </p>
                    </div>

                    <Link
                        to="/customer/book-service"
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-dark transition-colors"
                    >
                        <Plus size={19} />
                        Book a Service
                    </Link>

                </div>

                {/* Error Message */}
                {error && (
                    <div
                        role="alert"
                        className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <AlertCircle size={20} className="shrink-0" />

                        <p className="flex-1">
                            {error}
                        </p>

                        <button
                            onClick={fetchDashboardData}
                            className="font-semibold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                    {stats.map((stat) => {

                        const Icon = stat.icon;

                        return (
                            <Link
                                key={stat.title}
                                to={stat.path}
                                className="group min-w-0 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm hover:border-purple-200 hover:shadow-md transition-all duration-200"
                            >

                                <div className="flex items-center justify-between gap-2">

                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.background} ${stat.color}`}>
                                        <Icon size={23} strokeWidth={1.8} />
                                    </div>

                                    <ArrowUpRight
                                        size={19}
                                        className="text-gray-400 group-hover:text-primary transition-colors"
                                    />

                                </div>

                                <div className="mt-5">

                                    {loading ? (
                                        <div className="h-9 w-16 animate-pulse rounded-lg bg-gray-100" />
                                    ) : (
                                        <h3 className="text-3xl font-bold tracking-tight text-gray-900">
                                            {error ? "—" : stat.value}
                                        </h3>
                                    )}

                                    <p className="mt-1.5 text-sm font-medium text-gray-500">
                                        {stat.title}
                                    </p>

                                </div>

                            </Link>
                        );
                    })}

                </div>

                {/* Quick Actions */}
                <section className="rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-6 shadow-sm">

                    <div className="mb-5">

                        <h3 className="text-lg font-bold text-gray-900">
                            Quick Actions
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Everything you need, just a click away.
                        </p>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

                        {quickActions.map((action) => {

                            const Icon = action.icon;

                            return (
                                <Link
                                    key={action.title}
                                    to={action.path}
                                    className="group flex min-w-0 items-center gap-4 rounded-xl border border-gray-200 p-4 hover:border-purple-300 hover:bg-purple-50/40 transition-all duration-200"
                                >

                                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${action.background} ${action.color}`}>
                                        <Icon size={23} />
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <h4 className="text-sm font-semibold text-gray-800">
                                            {action.title}
                                        </h4>

                                        <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                            {action.description}
                                        </p>

                                    </div>

                                    <ArrowRight
                                        size={17}
                                        className="shrink-0 text-gray-400 group-hover:text-primary"
                                    />

                                </Link>
                            );
                        })}

                    </div>

                </section>

                {/* Recent Bookings */}
                <section className="rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-6 shadow-sm">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                        <div>
                            <h3 className="text-lg font-bold text-gray-900">
                                Recent Bookings
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Your latest service appointments.
                            </p>
                        </div>

                        <Link
                            to="/customer/my-bookings"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark"
                        >
                            View all
                            <ArrowRight size={16} />
                        </Link>

                    </div>

                    {loading ? (

                        <div className="flex flex-col items-center justify-center gap-3 py-14">

                            <LoaderCircle
                                size={30}
                                className="animate-spin text-primary"
                            />

                            <p className="text-sm text-gray-500">
                                Loading your bookings...
                            </p>

                        </div>

                    ) : error ? (

                        <div className="py-12 text-center text-sm text-gray-500">
                            Booking information is currently unavailable.
                        </div>

                    ) : bookings.length === 0 ? (

                        <div className="flex flex-col items-center py-12 text-center">

                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-50 text-primary">
                                <CalendarDays size={30} />
                            </div>

                            <h4 className="font-semibold text-gray-800">
                                No bookings yet
                            </h4>

                            <p className="mt-2 max-w-xs text-sm text-gray-500">
                                Book your first service and start taking better care of your vehicle.
                            </p>

                            <Link
                                to="/customer/book-service"
                                className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                            >
                                Book your first service
                            </Link>

                        </div>

                    ) : (

                        <div className="divide-y divide-gray-100">

                            {bookings.slice(0, 3).map((booking) => (

                                <div
                                    key={booking._id}
                                    className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                                >

                                    <div className="flex min-w-0 items-start gap-3">

                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-500">
                                            <Wrench size={21} />
                                        </div>

                                        <div className="min-w-0">

                                            <h4 className="break-words text-sm font-semibold text-gray-900">
                                                {booking.service?.name || "Service unavailable"}
                                            </h4>

                                            <p className="mt-1 break-words text-sm text-gray-500">
                                                {booking.garage?.name || "Garage unavailable"}
                                            </p>

                                            <p className="mt-1 break-words text-xs text-gray-400">
                                                {booking.vehicle
                                                    ? `${booking.vehicle.brand} ${booking.vehicle.model}`
                                                    : "Vehicle unavailable"}
                                            </p>

                                        </div>

                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">

                                        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[booking.status] || "bg-gray-50 text-gray-600 border-gray-200"}`}>
                                            {booking.status}
                                        </span>

                                        <p className="text-sm font-bold text-gray-900 sm:min-w-20 sm:text-right">
                                            {booking.service?.price != null
                                                ? `₹${Number(booking.service.price).toLocaleString("en-IN")}`
                                                : "Unavailable"}
                                        </p>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* Footer */}
                <footer className="pb-2 text-center text-xs text-gray-400">
                    © {new Date().getFullYear()} AutoCare. All rights reserved.
                </footer>

            </div>

        </DashboardLayout>
    );
};

export default CustomerDashboard;
