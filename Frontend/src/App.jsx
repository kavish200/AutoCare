import { Routes, Route, Navigate } from "react-router-dom";

// Public pages
import Home from "./pages/Home";
import Signup from "./pages/signup";
import Login from "./pages/login";
import VerifyEmail from "./pages/verifyEmail";

// Protected Route
import ProtectedRoute from "./components/ProtectedRoute";

// Customer pages
import CustomerDashboard from "./pages/customerDashboard";
import BookService from "./pages/bookService";
import MyBookings from "./pages/myBookings";
import MyVehicles from "./pages/myVehicles";
import Profile from "./pages/profile";

// Garage Manager pages
import GarageDashboard from "./pages/garageDashboard";
import MyGarage from "./pages/myGarage";
import ManageServices from "./pages/manageServices";
import ManageBookings from "./pages/manageBookings";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageGarages from "./pages/admin/ManageGarages";
import ManageUsers from "./pages/admin/ManageUsers";
import AdminManageBookings from "./pages/admin/ManageBookings";

const App = () => {
    return (
        <Routes>

            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/verify-email" element={<VerifyEmail />} />

            {/* Customer Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>

                <Route
                    path="/customer/dashboard"
                    element={<CustomerDashboard />}
                />

                <Route
                    path="/customer/book-service"
                    element={<BookService />}
                />

                <Route
                    path="/customer/my-bookings"
                    element={<MyBookings />}
                />

                <Route
                    path="/customer/my-vehicles"
                    element={<MyVehicles />}
                />

                <Route
                    path="/customer/profile"
                    element={<Profile />}
                />

            </Route>

            {/* Garage Manager Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={["garageManager"]} />}>

                <Route
                    path="/garage/dashboard"
                    element={<GarageDashboard />}
                />

                <Route
                    path="/garage/profile"
                    element={<MyGarage />}
                />

                <Route
                    path="/garage/services"
                    element={<ManageServices />}
                />

                <Route
                    path="/garage/bookings"
                    element={<ManageBookings />}
                />

            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>

                <Route
                    path="/admin/dashboard"
                    element={<AdminDashboard />}
                />

                <Route
                    path="/admin/garages"
                    element={<ManageGarages />}
                />

                <Route
                    path="/admin/users"
                    element={<ManageUsers />}
                />

                <Route
                    path="/admin/bookings"
                    element={<AdminManageBookings />}
                />

            </Route>

            {/* Unknown Routes */}
            <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
    );
};

export default App;