
import { useEffect, useState } from "react";
import api from "../../services/api";

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Fetch all bookings
    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await api.get("/admin/bookings", {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                    }
                });

                setBookings(response.data.bookings);
            } catch (err) {
                console.error("Error fetching bookings:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    // Filter bookings by status
    const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
        selectedStatus === "ALL" || booking.status === selectedStatus;

    const search = searchTerm.toLowerCase();

    const matchesSearch =
        booking.customer?.username?.toLowerCase().includes(search) ||
        booking.customer?.email?.toLowerCase().includes(search) ||
        booking.vehicle?.registrationNumber?.toLowerCase().includes(search) ||
        booking.service?.name?.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
});

    return (
        <div className="min-h-screen bg-slate-100 p-8">

            <h1 className="text-3xl font-bold text-slate-800 mb-6">
                Manage Bookings
            </h1>

            <button
    onClick={() => window.location.href = "/admin/dashboard"}
    className="mb-6 bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg"
>
    ← Back to Dashboard
</button>

            {/* Status Filter */}
            <div className="mb-6">
                <label className="block text-slate-700 font-medium mb-2">
                    Filter by Status
                </label>

                <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="border border-slate-300 rounded-lg px-4 py-2 bg-white"
                >
                    <option value="ALL">All Bookings</option>
                    <option value="BOOKED">Booked</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            <div className="mb-6">
    <label className="block text-slate-700 font-medium mb-2">
        Search Bookings
    </label>

    <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search customer, email, vehicle or service..."
        className="border border-slate-300 rounded-lg px-4 py-2 w-full md:w-96 bg-white"
    />
</div>

            {/* Bookings Table */}
            {loading ? (
                <p className="text-slate-600">Loading bookings...</p>
            ) : (
                <div className="overflow-x-auto bg-white rounded-xl shadow">

                    <table className="w-full text-left">

                        <thead className="bg-slate-200 text-slate-700">
                            <tr>
                                <th className="p-4">Customer</th>
                                <th className="p-4">Vehicle</th>
                                <th className="p-4">Service</th>
                                <th className="p-4">Garage</th>
                                <th className="p-4">Appointment</th>
                                <th className="p-4">Price</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredBookings.map((booking) => (
                                <tr key={booking._id} className="border-t">

                                    <td className="p-4">
                                        {booking.customer?.username || "N/A"}
                                        <p className="text-sm text-slate-500">
                                            {booking.customer?.email || "N/A"}
                                        </p>
                                    </td>

                                    <td className="p-4">
                                        {booking.vehicle
                                            ? `${booking.vehicle.brand} ${booking.vehicle.model}`
                                            : "N/A"}
                                        <p className="text-sm text-slate-500">
                                            {booking.vehicle?.registrationNumber || ""}
                                        </p>
                                    </td>

                                    <td className="p-4">
                                        {booking.service?.name || "N/A"}
                                    </td>

                                    <td className="p-4">
                                        {booking.garage?.name || "N/A"}
                                    </td>

                                    <td className="p-4">
                                        {new Date(booking.appointmentDate).toLocaleString()}
                                    </td>

                                    <td className="p-4">
                                        ₹{booking.service?.price ?? "N/A"}
                                    </td>

                                    <td className="p-4">
                                        <span className="font-semibold">
                                            {booking.status}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <button
                                            onClick={() => setSelectedBooking(booking)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                                        >
                                            View Details
                                        </button>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                    {filteredBookings.length === 0 && (
                        <p className="text-center p-6 text-slate-500">
                            No bookings found.
                        </p>
                    )}

                </div>
            )}

            {/* Selected Booking Details */}
            {selectedBooking && (
                <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">

                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-slate-800">
                            Booking Details
                        </h2>

                        <button
                            onClick={() => setSelectedBooking(null)}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
                        >
                            Close
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        <div>
                            <h3 className="font-bold text-lg mb-2">
                                Customer Information
                            </h3>
                            <p>Name: {selectedBooking.customer?.username || "N/A"}</p>
                            <p>Email: {selectedBooking.customer?.email || "N/A"}</p>
                            <p>Phone: {selectedBooking.customer?.phone || "N/A"}</p>
                        </div>

                        <div>
                            <h3 className="font-bold text-lg mb-2">
                                Vehicle Information
                            </h3>
                            <p>Brand: {selectedBooking.vehicle?.brand || "N/A"}</p>
                            <p>Model: {selectedBooking.vehicle?.model || "N/A"}</p>
                            <p>Registration: {selectedBooking.vehicle?.registrationNumber || "N/A"}</p>
                        </div>

                        <div>
                            <h3 className="font-bold text-lg mb-2">
                                Service Information
                            </h3>
                            <p>Service: {selectedBooking.service?.name || "N/A"}</p>
                            <p>Price: ₹{selectedBooking.service?.price ?? "N/A"}</p>
                        </div>

                        <div>
                            <h3 className="font-bold text-lg mb-2">
                                Booking Information
                            </h3>
                            <p>Booking ID: {selectedBooking._id}</p>
                            <p>Garage: {selectedBooking.garage?.name || "N/A"}</p>
                            <p>Status: {selectedBooking.status}</p>
                            <p>
                                Appointment: {new Date(
                                    selectedBooking.appointmentDate
                                ).toLocaleString()}
                            </p>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default ManageBookings;
