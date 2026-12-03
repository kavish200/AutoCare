
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const DashboardLayout = ({ children, role, user }) => {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const location = useLocation();

    // Close mobile sidebar when navigating
    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    // Close sidebar using Escape key
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setSidebarOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    // Prevent background scrolling when mobile sidebar is open
    useEffect(() => {
        if (!sidebarOpen) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [sidebarOpen]);

    // Reset mobile sidebar when switching to desktop
    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 1024px)");

        const handleResize = (event) => {
            if (event.matches) {
                setSidebarOpen(false);
            }
        };

        mediaQuery.addEventListener("change", handleResize);

        return () => {
            mediaQuery.removeEventListener("change", handleResize);
        };
    }, []);

    return (
        <div className="min-h-dvh bg-background">

            {/* Desktop Sidebar */}
            <div className="hidden lg:block fixed top-0 left-0 bottom-0 z-40">
                <Sidebar role={role} />
            </div>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Mobile Sidebar */}
            {sidebarOpen && (
                <div className="fixed top-0 left-0 bottom-0 z-50 lg:hidden shadow-2xl">

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close navigation menu"
                        className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-purple-100 hover:text-primary"
                    >
                        <X size={20} />
                    </button>

                    <Sidebar role={role} />

                </div>
            )}

            {/* Main Content Area */}
            <div className="min-w-0 min-h-dvh lg:ml-64">

                <Navbar
                    user={user}
                    role={role}
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="min-w-0 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>

            </div>

        </div>
    );
};

export default DashboardLayout;
