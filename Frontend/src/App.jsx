import { Routes, Route, Navigate } from 'react-router-dom'
import Signup from './pages/signup'
import Login from './pages/login'
import VerifyEmail from './pages/verifyEmail'
import CustomerDashboard from './pages/customerDashboard'
import BookService from './pages/bookService'
import MyBookings from './pages/myBookings'
import MyVehicles from './pages/myVehicles'
import Profile from "./pages/profile";
import GarageDashboard from "./pages/garageDashboard";
import MyGarage from "./pages/myGarage";
import ManageServices from "./pages/manageServices";
import ManageBookings from "./pages/manageBookings";
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageGarages from "./pages/admin/ManageGarages";
import ManageUsers from "./pages/admin/ManageUsers";
import AdminManageBookings from "./pages/admin/ManageBookings";
import Home from "./pages/Home";

const DashboardPlaceholder = ({ title }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <h1 className="text-3xl font-bold">{title}</h1>
    </div>
  )
}

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />

      <Route
    path="/customer/dashboard"
    element={<CustomerDashboard />}
/>

        <Route 
        path="/garage/dashboard" 
        element={<GarageDashboard />} 
      />

      <Route
    path="/admin/dashboard"
    element={<AdminDashboard />}
/>

      <Route 
        path="/verify-email" 
        element={<VerifyEmail />} 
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

      {/* Garage routes */}
      <Route path="/garage/profile" element={<MyGarage />} />
      <Route path="/garage/services" element={<ManageServices />} />
      <Route
    path="/garage/bookings"
    element={<ManageBookings />}
/>

{/* Admin routes */}
<Route
    path="/admin/garages"
    element={<ManageGarages />}
/>

<Route
    path="/admin/users"
    element={<ManageUsers />}
/>

<Route path="/admin/bookings" element={<AdminManageBookings />} />

    </Routes>
  )
}

export default App
