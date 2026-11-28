
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminDashboard = () => {
    const navigate = useNavigate();

    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get("/admin/dashboard-stats", {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                    }
                });

                setStats(response.data.stats);
            } catch (err) {
                console.error("Error fetching dashboard stats:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const managementSections = [
        {
            title: "Manage Garages",
            description: "View garages, approve requests, reject or suspend garages.",
            icon: "🏢",
            color: "blue",
            path: "/admin/garages"
        },
        {
            title: "Manage Users",
            description: "View customers and garage managers and manage their accounts.",
            icon: "👥",
            color: "purple",
            path: "/admin/users"
        },
        {
            title: "Manage Bookings",
            description: "View all customer bookings and monitor their service status.",
            icon: "📅",
            color: "green",
            path: "/admin/bookings"
        }
    ];

    const dashboardStats = [
        { title: "Total Users", value: stats.totalUsers },
        { title: "Total Garages", value: stats.totalGarages },
        { title: "Total Bookings", value: stats.totalBookings },
        { title: "Pending Garages", value: stats.pendingGarages }
    ];

    return (
        <div className="min-h-screen bg-slate-100">

            {/* Navbar */}
            <nav className="bg-slate-950 px-8 py-5 text-white flex justify-between items-center">
                <h1 className="text-2xl font-bold text-blue-400">
                    AutoCare Admin
                </h1>

                <button
                    onClick={() => {
                        localStorage.removeItem("accessToken");
                        navigate("/login");
                    }}
                    className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-lg"
                >
                    Logout
                </button>
            </nav>

            <div className="p-8 max-w-7xl mx-auto">

                {/* Welcome Section */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-slate-800">
                        Admin Dashboard
                    </h2>

                    <p className="text-slate-500 mt-2">
                        Welcome to AutoCare. Manage your entire platform from here.
                    </p>
                </div>

                {/* Statistics */}
                <h3 className="text-xl font-bold text-slate-800 mb-4">
                    Platform Overview
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                    {dashboardStats.map((item) => (
                        <div
                            key={item.title}
                            className="bg-white p-6 rounded-xl shadow-sm"
                        >
                            <h4 className="text-slate-500 font-medium">
                                {item.title}
                            </h4>

                            <p className="text-3xl font-bold text-slate-800 mt-3">
                                {loading ? "..." : item.value ?? 0}
                            </p>
                        </div>
                    ))}

                </div>

                {/* Management Sections */}
                <h3 className="text-xl font-bold text-slate-800 mt-10 mb-4">
                    Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {managementSections.map((section) => (
                        <div
                            key={section.path}
                            onClick={() => navigate(section.path)}
                            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition cursor-pointer border border-slate-200"
                        >
                            <div className="text-4xl mb-4">
                                {section.icon}
                            </div>

                            <h4 className="text-xl font-bold text-slate-800">
                                {section.title}
                            </h4>

                            <p className="text-slate-500 mt-3 min-h-12">
                                {section.description}
                            </p>

                            <button className="mt-5 text-blue-600 font-semibold hover:text-blue-800">
                                Open Section →
                            </button>
                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;
