
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const GarageDashboard = () => {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalServices: 0,
        pendingBookings: 0,
        completedBookings: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem("accessToken");

                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                };

                const [serviceResponse, bookingResponse] =
                    await Promise.all([
                        api.get("/service/getServices", config),
                        api.get("/booking/garageBookings", config)
                    ]);

                const services = serviceResponse.data.services;
                const bookings = bookingResponse.data.bookings;

                setStats({
                    totalServices: services.length,

                    pendingBookings: bookings.filter(
                        (booking) => booking.status === "BOOKED"
                    ).length,

                    completedBookings: bookings.filter(
                        (booking) => booking.status === "COMPLETED"
                    ).length
                });

            } catch (err) {
                console.error("Dashboard data error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const handleLogout = async () => {
        try {
            await api.get("/auth/logout");
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            localStorage.removeItem("accessToken");
            navigate("/login");
        }
    };

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Navbar */}
            <nav className="flex items-center justify-between bg-slate-950 px-6 py-4 text-white">
                <h1 className="text-2xl font-bold text-blue-400">
                    AutoCare
                </h1>

                <div className="flex items-center gap-6">
                    <span className="text-sm">Garage Manager</span>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-500 px-4 py-2 text-sm hover:bg-red-600"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <div className="flex">

                {/* Sidebar */}
                <aside className="hidden min-h-screen w-64 bg-white p-6 shadow-md md:block">
                    <h2 className="mb-6 text-lg font-semibold text-gray-700">
                        Menu
                    </h2>

                    <div className="space-y-4">
                        <Link
                            to="/garage/dashboard"
                            className="block rounded-lg bg-blue-50 p-3 font-medium text-blue-600"
                        >
                            Dashboard
                        </Link>

                        <Link
                            to="/garage/profile"
                            className="block p-3"
                        >
                            My Garage
                        </Link>

                        <Link
                            to="/garage/services"
                            className="block p-3"
                        >
                            Manage Services
                        </Link>

                        <Link
                            to="/garage/bookings"
                            className="block p-3"
                        >
                            Manage Bookings
                        </Link>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-6 md:p-10">
                    <h2 className="text-3xl font-bold text-gray-800">
                        Welcome to AutoCare!
                    </h2>

                    <p className="mt-2 text-gray-500">
                        Manage your garage, services and customer bookings.
                    </p>

                    {/* Dashboard Statistics */}
                    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                        {/* Total Services */}
                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <p className="text-gray-500">
                                Total Services
                            </p>

                            <h3 className="mt-3 text-3xl font-bold text-gray-800">
                                {loading ? "..." : stats.totalServices}
                            </h3>
                        </div>

                        {/* Pending Bookings */}
                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <p className="text-gray-500">
                                Pending Bookings
                            </p>

                            <h3 className="mt-3 text-3xl font-bold text-yellow-500">
                                {loading ? "..." : stats.pendingBookings}
                            </h3>
                        </div>

                        {/* Completed Bookings */}
                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <p className="text-gray-500">
                                Completed Bookings
                            </p>

                            <h3 className="mt-3 text-3xl font-bold text-green-600">
                                {loading ? "..." : stats.completedBookings}
                            </h3>
                        </div>

                    </div>
                </main>

            </div>
        </div>
    );
};

export default GarageDashboard;
