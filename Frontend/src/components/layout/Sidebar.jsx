import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Car,
    CalendarPlus,
    ClipboardList,
    UserRound,
    Warehouse,
    Wrench,
    Users,
    LogOut
} from "lucide-react";

import api from "../../services/api";

const Sidebar = ({ role }) => {
    const navigate = useNavigate();

    const menus = {
        customer: [
            {
                title: "MAIN",
                items: [
                    {
                        name: "Dashboard",
                        path: "/customer/dashboard",
                        icon: LayoutDashboard
                    }
                ]
            },
            {
                title: "VEHICLES & SERVICES",
                items: [
                    {
                        name: "My Vehicles",
                        path: "/customer/my-vehicles",
                        icon: Car
                    },
                    {
                        name: "Book Service",
                        path: "/customer/book-service",
                        icon: CalendarPlus
                    },
                    {
                        name: "My Bookings",
                        path: "/customer/my-bookings",
                        icon: ClipboardList
                    }
                ]
            },
            {
                title: "ACCOUNT",
                items: [
                    {
                        name: "My Profile",
                        path: "/customer/profile",
                        icon: UserRound
                    }
                ]
            }
        ],

        garageManager: [
            {
                title: "MAIN",
                items: [
                    {
                        name: "Dashboard",
                        path: "/garage/dashboard",
                        icon: LayoutDashboard
                    }
                ]
            },
            {
                title: "WORKSHOP OPERATIONS",
                items: [
                    {
                        name: "My Garage",
                        path: "/garage/profile",
                        icon: Warehouse
                    },
                    {
                        name: "Manage Services",
                        path: "/garage/services",
                        icon: Wrench
                    },
                    {
                        name: "Manage Bookings",
                        path: "/garage/bookings",
                        icon: ClipboardList
                    }
                ]
            }
        ],

        admin: [
            {
                title: "MAIN",
                items: [
                    {
                        name: "Dashboard",
                        path: "/admin/dashboard",
                        icon: LayoutDashboard
                    }
                ]
            },
            {
                title: "MANAGEMENT",
                items: [
                    {
                        name: "Manage Garages",
                        path: "/admin/garages",
                        icon: Warehouse
                    },
                    {
                        name: "Manage Users",
                        path: "/admin/users",
                        icon: Users
                    },
                    {
                        name: "Manage Bookings",
                        path: "/admin/bookings",
                        icon: ClipboardList
                    }
                ]
            }
        ]
    };

    const roleNames = {
        customer: "Customer Account",
        garageManager: "Garage Manager",
        admin: "Admin Account"
    };

    const handleLogout = async () => {
        try {
            await api.get("/auth/logout");
            localStorage.removeItem("accessToken");
            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Logout failed:", err);
            alert("Unable to logout. Please try again.");
        }
    };

    return (
        <aside className="w-64 max-w-[85vw] h-dvh shrink-0 bg-white border-r border-gray-100 flex flex-col">

            {/* Brand */}
            <div className="flex items-center gap-3 px-6 py-6 border-b border-gray-100">

                <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white">
                    <Wrench size={21} />
                </div>

                <div>
                    <h1 className="text-xl font-extrabold tracking-tight">
                        Auto<span className="text-primary">Care</span>
                    </h1>

                    <p className="text-xs text-gray-500 mt-0.5">
                        {roleNames[role]}
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-4 py-5">

                {(menus[role] || []).map((group) => (
                    <div
                        key={group.title}
                        className="mb-6 pb-4 border-b border-gray-100"
                    >
                        <p className="px-3 mb-3 text-[10px] font-semibold tracking-wider text-gray-500">
                            {group.title}
                        </p>

                        <div className="space-y-1.5">

                            {group.items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium border transition-all duration-200 ${
                                                isActive
                                                    ? "bg-primary-light text-primary border-purple-300"
                                                    : "text-gray-600 border-transparent hover:bg-gray-50 hover:text-primary"
                                            }`
                                        }
                                    >
                                        <Icon size={18} strokeWidth={1.8} />

                                        <span>{item.name}</span>
                                    </NavLink>
                                );
                            })}

                        </div>
                    </div>
                ))}

            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-gray-100">

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                >
                    <LogOut size={18} className="text-red-500" />
                    Logout
                </button>

            </div>

        </aside>
    );
};

export default Sidebar;
