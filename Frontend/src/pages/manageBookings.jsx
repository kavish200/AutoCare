
import { useEffect, useState } from "react";
import api from "../services/api";

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const token = localStorage.getItem("accessToken");

                const response = await api.get(
                    "/booking/garageBookings",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setBookings(response.data.bookings);
            } catch (err) {
                console.error("Error fetching bookings:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to fetch bookings."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    const handleUpdateStatus = async (bookingId, status) => {
        const action = {
            CONFIRMED: "accept",
            CANCELLED: "reject",
            COMPLETED: "complete"
        }[status];

        const confirmAction = window.confirm(
            `Are you sure you want to ${action} this booking?`
        );

        if (!confirmAction) return;

        try {
            const token = localStorage.getItem("accessToken");

            await api.put(
                `/booking/updateBookingStatus/${bookingId}`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setBookings((prevBookings) =>
                prevBookings.map((booking) =>
                    booking._id === bookingId
                        ? { ...booking, status }
                        : booking
                )
            );

            const successMessage = {
                CONFIRMED: "Booking accepted successfully!",
                CANCELLED: "Booking rejected successfully!",
                COMPLETED: "Booking marked as completed successfully!"
            };

            alert(successMessage[status]);

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to update booking status."
            );
        }
    };

    if (loading) {
        return (
            <p className="p-6 text-center">
                Loading bookings...
            </p>
        );
    }

    if (error) {
        return (
            <p className="p-6 text-center text-red-500">
                {error}
            </p>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 p-6">
            <h1 className="text-3xl font-bold text-gray-800">
                Manage Bookings
            </h1>

            <p className="mt-2 text-gray-600">
                View customer service bookings for your garage.
            </p>

            <div className="mt-8">
                {bookings.length === 0 ? (
                    <p className="rounded-lg bg-white p-6 text-gray-600 shadow">
                        No bookings received yet.
                    </p>
                ) : (
                    <div className="grid gap-5">
                        {bookings.map((booking) => (
                            <div
                                key={booking._id}
                                className="rounded-xl bg-white p-6 shadow"
                            >
                                <h2 className="text-xl font-semibold">
                                    {booking.service?.name}
                                </h2>

                                <div className="mt-4 space-y-2 text-gray-700">
                                    <p>
                                        <strong>Customer:</strong>{" "}
                                        {booking.customer?.username}
                                    </p>

                                    <p>
                                        <strong>Email:</strong>{" "}
                                        {booking.customer?.email}
                                    </p>

                                    <p>
                                        <strong>Phone:</strong>{" "}
                                        {booking.customer?.phone}
                                    </p>

                                    <p>
                                        <strong>Vehicle:</strong>{" "}
                                        {booking.vehicle?.brand}{" "}
                                        {booking.vehicle?.model}
                                    </p>

                                    <p>
                                        <strong>Registration:</strong>{" "}
                                        {booking.vehicle?.registrationNumber}
                                    </p>

                                    <p>
                                        <strong>Service Price:</strong>{" "}
                                        ₹{booking.service?.price}
                                    </p>

                                    <p>
                                        <strong>Appointment:</strong>{" "}
                                        {new Date(
                                            booking.appointmentDate
                                        ).toLocaleString("en-IN")}
                                    </p>

                                    <p>
                                        <strong>Status:</strong>{" "}
                                        <span className="font-semibold">
                                            {booking.status}
                                        </span>
                                    </p>

                                    {/* Accept and Reject Buttons */}
                                    {booking.status === "BOOKED" && (
                                        <div className="mt-5 flex gap-3">
                                            <button
                                                onClick={() =>
                                                    handleUpdateStatus(
                                                        booking._id,
                                                        "CONFIRMED"
                                                    )
                                                }
                                                className="rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700"
                                            >
                                                Accept
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleUpdateStatus(
                                                        booking._id,
                                                        "CANCELLED"
                                                    )
                                                }
                                                className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {/* Mark as Completed Button */}
                                    {booking.status === "CONFIRMED" && (
                                        <button
                                            onClick={() =>
                                                handleUpdateStatus(
                                                    booking._id,
                                                    "COMPLETED"
                                                )
                                            }
                                            className="mt-5 rounded-lg bg-purple-600 px-5 py-2 text-white hover:bg-purple-700"
                                        >
                                            Mark as Completed
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageBookings;
