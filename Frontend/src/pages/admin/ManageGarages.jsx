
import { useEffect, useState } from "react";
import api from "../../services/api";

const ManageGarages = () => {
    const [garages, setGarages] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch all garages
    useEffect(() => {
        const fetchGarages = async () => {
            try {
                const response = await api.get("/admin/garages", {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                    }
                });

                setGarages(response.data.garages);

            } catch (err) {
                console.error("Error fetching garages:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchGarages();
    }, []);

    // Approve garage
    const handleApprove = async (garageId) => {
        try {
            await api.put(
                `/admin/garages/${garageId}/approve`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                    }
                }
            );

            alert("Garage approved successfully!");

            setGarages((prevGarages) =>
                prevGarages.map((garage) =>
                    garage._id === garageId
                        ? { ...garage, status: "APPROVED" }
                        : garage
                )
            );

        } catch (err) {
            console.error("Error approving garage:", err);
            alert(err.response?.data?.message || "Failed to approve garage");
        }
    };

    // Reject garage
    const handleReject = async (garageId) => {
        try {
            await api.put(
                `/admin/garages/${garageId}/reject`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                    }
                }
            );

            alert("Garage rejected successfully!");

            setGarages((prevGarages) =>
                prevGarages.map((garage) =>
                    garage._id === garageId
                        ? { ...garage, status: "REJECTED" }
                        : garage
                )
            );

        } catch (err) {
            console.error("Error rejecting garage:", err);
            alert(err.response?.data?.message || "Failed to reject garage");
        }
    };

    // Suspend garage
    const handleSuspend = async (garageId) => {
        try {
            await api.put(
                `/admin/garages/${garageId}/suspend`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                    }
                }
            );

            alert("Garage suspended successfully!");

            setGarages((prevGarages) =>
                prevGarages.map((garage) =>
                    garage._id === garageId
                        ? { ...garage, status: "SUSPENDED" }
                        : garage
                )
            );

        } catch (err) {
            console.error("Error suspending garage:", err);
            alert(err.response?.data?.message || "Failed to suspend garage");
        }
    };

    // Reactivate garage
    const handleReactivate = async (garageId) => {
        try {
            await api.put(
                `/admin/garages/${garageId}/reactivate`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                    }
                }
            );

            alert("Garage reactivated successfully!");

            setGarages((prevGarages) =>
                prevGarages.map((garage) =>
                    garage._id === garageId
                        ? { ...garage, status: "APPROVED" }
                        : garage
                )
            );

        } catch (err) {
            console.error("Error reactivating garage:", err);
            alert(err.response?.data?.message || "Failed to reactivate garage");
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8">

            <h1 className="text-3xl font-bold text-slate-800 mb-6">
                Manage Garages
            </h1>

            {loading ? (
                <p>Loading garages...</p>
            ) : garages.length === 0 ? (
                <p className="text-slate-500">No garages found.</p>
            ) : (
                <div className="bg-white rounded-xl shadow overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-slate-200">
                            <tr>
                                <th className="p-4">Garage Name</th>
                                <th className="p-4">Owner</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Location</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {garages.map((garage) => (
                                <tr key={garage._id} className="border-t">

                                    <td className="p-4 font-medium">
                                        {garage.garageName}
                                    </td>

                                    <td className="p-4">
                                        {garage.owner?.username || "N/A"}
                                    </td>

                                    <td className="p-4">
                                        {garage.status}
                                    </td>

                                    <td className="p-4">
                                        {garage.address || "N/A"}
                                    </td>

                                    <td className="p-4 whitespace-nowrap">

                                        {garage.status === "PENDING" && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(garage._id)}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded mr-2"
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    onClick={() => handleReject(garage._id)}
                                                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded"
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        )}

                                        {garage.status === "APPROVED" && (
                                            <button
                                                onClick={() => handleSuspend(garage._id)}
                                                className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded"
                                            >
                                                Suspend
                                            </button>
                                        )}

                                        {garage.status === "SUSPENDED" && (
                                            <button
                                                onClick={() => handleReactivate(garage._id)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded"
                                            >
                                                Reactivate
                                            </button>
                                        )}

                                        {garage.status === "REJECTED" && (
                                            <span className="text-slate-400">
                                                No action
                                            </span>
                                        )}

                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

        </div>
    );
};

export default ManageGarages;
