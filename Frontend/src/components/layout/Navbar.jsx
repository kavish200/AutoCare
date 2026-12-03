
import { Menu, Bell } from "lucide-react";

const Navbar = ({ user, role, onMenuClick }) => {

    const roleNames = {
        customer: "Customer Account",
        garageManager: "Garage Manager",
        admin: "Admin Account"
    };

    const hour = new Date().getHours();

    const greeting =
        hour < 12
            ? "Good morning"
            : hour < 17
            ? "Good afternoon"
            : "Good evening";

    const username = user?.username || roleNames[role] || "User";

    return (
        <header className="sticky top-0 z-30 bg-white border-b border-gray-100">

            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-4">

                {/* Left Section */}
                <div className="flex items-center gap-3 min-w-0">

                    {/* Mobile and Tablet Menu */}
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open navigation menu"
                        className="lg:hidden shrink-0 p-2.5 rounded-xl text-gray-600 hover:bg-purple-50 hover:text-primary transition-colors"
                    >
                        <Menu size={23} />
                    </button>

                    {/* Mobile Branding */}
                    <div className="sm:hidden min-w-0">
                        <h1 className="text-lg font-extrabold tracking-tight">
                            Auto<span className="text-primary">Care</span>
                        </h1>

                        <p className="text-[11px] text-gray-500 truncate">
                            {roleNames[role]}
                        </p>
                    </div>

                    {/* Tablet and Desktop Greeting */}
                    <div className="hidden sm:block min-w-0">

                        <h1 className="text-lg lg:text-xl font-bold text-gray-900 truncate">
                            {greeting}, {username}! 👋
                        </h1>

                        <p className="text-xs lg:text-sm text-gray-500 mt-1">
                            Welcome back to AutoCare.
                        </p>

                    </div>

                </div>

                {/* Right Section */}
                <div className="flex items-center gap-2 sm:gap-4 shrink-0">

                    {/* Notifications - Reserved for future integration */}
                    <div
                        title="Notifications coming soon"
                        className="p-2.5 rounded-full bg-gray-50 text-gray-500"
                    >
                        <Bell size={20} />
                    </div>

                    {/* User Avatar */}
                    <div className="flex items-center gap-3">

                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-primary text-white flex items-center justify-center font-semibold shrink-0">
                            {username.charAt(0).toUpperCase()}
                        </div>

                        <div className="hidden xl:block max-w-40">

                            <p className="text-sm font-semibold text-gray-800 truncate">
                                {username}
                            </p>

                            <p className="text-xs text-gray-500">
                                {roleNames[role]}
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </header>
    );
};

export default Navbar;
