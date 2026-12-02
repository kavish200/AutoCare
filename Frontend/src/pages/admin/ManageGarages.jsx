
import { useEffect, useState } from "react";
import api from "../../services/api";

const ManageGarages = () => {
    const [garages, setGarages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedGarage, setSelectedGarage] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const garagesPerPage = 5;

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

    const handleDelete = async (garageId) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to permanently delete this garage?"
    );

    if (!confirmDelete) return;

    try {
        const response = await api.delete(
            `/admin/garages/${garageId}`,
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                }
            }
        );

        setGarages((prevGarages) =>
            prevGarages.filter((garage) => garage._id !== garageId)
        );

        alert(response.data.message);

    } catch (err) {
        alert(
            err.response?.data?.message || "Error deleting garage"
        );
    }
};

    const filteredGarages = garages.filter((garage) => {
    const search = searchTerm.toLowerCase();

    return (
        garage.name?.toLowerCase().includes(search) ||
        garage.owner?.username?.toLowerCase().includes(search) ||
        garage.address?.toLowerCase().includes(search)
    );
});

const indexOfLastGarage = currentPage * garagesPerPage;
const indexOfFirstGarage = indexOfLastGarage - garagesPerPage;

const currentGarages = filteredGarages.slice(
    indexOfFirstGarage,
    indexOfLastGarage
);

const totalPages = Math.ceil(
    filteredGarages.length / garagesPerPage
);

    return (
        <div className="min-h-screen bg-slate-100 p-8">

            <h1 className="text-3xl font-bold text-slate-800 mb-6">
                Manage Garages
            </h1>

            <button
    onClick={() => window.location.href = "/admin/dashboard"}
    className="mb-6 bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg"
>
    ← Back to Dashboard
</button>

<div className="mb-6">
    <label className="block text-slate-700 font-medium mb-2">
        Search Garages
    </label>

    <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search by garage name, owner or address..."
        className="border border-slate-300 rounded-lg px-4 py-2 w-full md:w-96 bg-white"
    />
</div>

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
                            {currentGarages.map((garage) => (
                                <tr key={garage._id} className="border-t">

                                    <td className="p-4 font-medium">
                                        {garage.name || "N/A"}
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

                                        <button
    onClick={() => setSelectedGarage(garage)}
    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded mr-2"
>
    View Details
</button>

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
    <button
        onClick={() => handleDelete(garage._id)}
        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
    >
        Delete
    </button>
)}

                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

            <div className="flex justify-center items-center gap-4 mt-6">

    <button
        onClick={() => setCurrentPage((prev) => prev - 1)}
        disabled={currentPage === 1}
        className="bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg"
    >
        Previous
    </button>

    <span className="font-medium text-slate-700">
        Page {currentPage} of {totalPages || 1}
    </span>

    <button
        onClick={() => setCurrentPage((prev) => prev + 1)}
        disabled={currentPage === totalPages || totalPages === 0}
        className="bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg"
    >
        Next
    </button>

</div>

            {selectedGarage && (
    <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">

        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
                Garage Details
            </h2>

            <button
                onClick={() => setSelectedGarage(null)}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
                Close
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
                <h3 className="font-bold text-lg mb-2">Garage Information</h3>
                <p>Name: {selectedGarage.name}</p>
                <p>Phone: {selectedGarage.phone}</p>
                <p>Address: {selectedGarage.address}</p>
                <p>Status: {selectedGarage.status}</p>
            </div>

            <div>
                <h3 className="font-bold text-lg mb-2">Owner Information</h3>
                <p>Name: {selectedGarage.owner?.username || "N/A"}</p>
                <p>Email: {selectedGarage.owner?.email || "N/A"}</p>
                <p>Phone: {selectedGarage.owner?.phone || "N/A"}</p>
            </div>

        </div>
    </div>
)}

        </div>
    );
};

export default ManageGarages;
