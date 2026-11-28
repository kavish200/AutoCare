import { useEffect, useState } from "react";
import api from "../../services/api";

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [selectedBooking, setSelectedBooking] = useState(null);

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

const filteredBookings = bookings.filter((booking) => {
    if (selectedStatus === "ALL") {
        return true;
    }

    return booking.status === selectedStatus;
});

    return (
    <div className="min-h-screen bg-slate-100 p-8">

        <h1 className="text-3xl font-bold text-slate-800 mb-6">
            Manage Bookings
        </h1>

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

    </div>
);
};

export default ManageBookings;