
import { Link } from "react-router-dom";

const GarageDashboard = () => {
    return (
        <div className="min-h-screen bg-slate-100">

            {/* Navbar */}
            <nav className="bg-slate-950 px-6 py-4 text-white flex items-center justify-between">
                <h1 className="text-2xl font-bold text-blue-400">
                    AutoCare
                </h1>

                <div className="flex items-center gap-6">
                    <span className="text-sm">Garage Manager</span>
                    <button className="rounded-lg bg-red-500 px-4 py-2 text-sm hover:bg-red-600">
                        Logout
                    </button>
                </div>
            </nav>

            <div className="flex">

                {/* Sidebar */}
                <aside className="hidden md:block w-64 min-h-screen bg-white shadow-md p-6">
                    <h2 className="mb-6 text-lg font-semibold text-gray-700">
                        Menu
                    </h2>

                    <div className="space-y-4">
                        <Link to="/garage/dashboard" className="block rounded-lg bg-blue-50 p-3 font-medium text-blue-600">
                            Dashboard
                        </Link>

                        <Link to="/garage/profile" className="block p-3">
                            My Garage
                        </Link>

                        <Link to="/garage/services" className="block p-3">
                            Manage Services
                        </Link>

                        <Link to="/garage/bookings" className="block p-3">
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

                    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <p className="text-gray-500">Total Services</p>
                            <h3 className="mt-3 text-3xl font-bold text-gray-800">0</h3>
                        </div>

                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <p className="text-gray-500">Pending Bookings</p>
                            <h3 className="mt-3 text-3xl font-bold text-yellow-500">0</h3>
                        </div>

                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <p className="text-gray-500">Completed Bookings</p>
                            <h3 className="mt-3 text-3xl font-bold text-green-600">0</h3>
                        </div>

                    </div>
                </main>

            </div>
        </div>
    );
};

export default GarageDashboard;
