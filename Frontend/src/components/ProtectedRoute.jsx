import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../services/api";

const roleRoutes = {
    customer: "/customer/dashboard",
    garageManager: "/garage/dashboard",
    admin: "/admin/dashboard"
};

const ProtectedRoute = ({ allowedRoles }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const verifyUser = async () => {
            try {
                const token = localStorage.getItem("accessToken");

                if (!token) {
                    return;
                }

                const response = await api.get("/auth/getMe", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setUser(response.data.user);

            } catch (err) {
                if ([401, 403].includes(err.response?.status)) {
                    localStorage.removeItem("accessToken");
                } else {
                    setError(true);
                }
            } finally {
                setLoading(false);
            }
        };

        verifyUser();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />

                <p className="mt-4 text-sm text-gray-500">
                    Verifying your session...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4">
                <p className="text-gray-600">
                    Unable to verify your session.
                </p>

                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-purple-600 px-5 py-2 text-white"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        return (
            <Navigate
                to={roleRoutes[user.role] || "/login"}
                replace
            />
        );
    }

    return <Outlet />;
};

export default ProtectedRoute;