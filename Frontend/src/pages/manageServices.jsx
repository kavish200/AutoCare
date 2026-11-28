
import { useEffect, useState } from "react";
import api from "../services/api";

const ManageServices = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: "",
        price: ""
    });
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const fetchServices = async () => {
        try {
            const token = localStorage.getItem("accessToken");

            const response = await api.get("/service/getServices", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setServices(response.data.services);
        } catch (err) {
            console.error("Error fetching services:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("accessToken");

            const response = await api.post(
                "/service/createServices",
                {
                    name: formData.name,
                    price: Number(formData.price)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setServices([...services, response.data.service]);
            setFormData({ name: "", price: "" });
            setMessage("Service added successfully!");
        } catch (err) {
            setMessage(
                err.response?.data?.message || "Error adding service."
            );
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("accessToken");

            const response = await api.put(
                `/service/updateService/${editingId}`,
                {
                    name: formData.name,
                    price: Number(formData.price)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setServices(services.map((service) =>
                service._id === editingId
                    ? response.data.service
                    : service
            ));

            setEditingId(null);
            setFormData({ name: "", price: "" });
            setMessage("Service updated successfully!");
        } catch (err) {
            setMessage(
                err.response?.data?.message || "Error updating service."
            );
        }
    };

    const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this service?"
    );

    if (!confirmDelete) return;

    try {
        const token = localStorage.getItem("accessToken");

        await api.delete(`/service/deleteService/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        setServices(services.filter(
            (service) => service._id !== id
        ));

        setMessage("Service deleted successfully!");
    } catch (err) {
        setMessage(
            err.response?.data?.message || "Error deleting service."
        );
    }
};

    const handleEdit = (service) => {
        setEditingId(service._id);
        setFormData({
            name: service.name,
            price: service.price.toString()
        });
        setMessage("");
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData({ name: "", price: "" });
        setMessage("");
    };

    if (loading) {
        return <p className="p-6">Loading services...</p>;
    }

    return (
        <div className="min-h-screen bg-slate-100 p-6">
            <h1 className="text-3xl font-bold text-gray-800">
                Manage Services
            </h1>

            {message && (
                <p className="mt-4 text-blue-600">{message}</p>
            )}

            <form
                onSubmit={editingId ? handleUpdate : handleSubmit}
                className="mt-6 max-w-xl space-y-4 rounded-xl bg-white p-6 shadow"
            >
                <h2 className="text-xl font-semibold">
                    {editingId ? "Edit Service" : "Add New Service"}
                </h2>

                <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Service Name"
                    required
                    className="w-full rounded-lg border p-3"
                />

                <input
                    name="price"
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Service Price"
                    required
                    className="w-full rounded-lg border p-3"
                />

                <div className="flex gap-3">
                    <button
                        type="submit"
                        className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
                    >
                        {editingId ? "Save Changes" : "Add Service"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="rounded-lg bg-gray-500 px-6 py-3 text-white hover:bg-gray-600"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="mt-8">
                <h2 className="text-2xl font-semibold text-gray-800">
                    Your Services
                </h2>

                {services.length === 0 ? (
                    <p className="mt-4 text-gray-600">
                        No services added yet.
                    </p>
                ) : (
                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service) => (
                            <div
                                key={service._id}
                                className="rounded-xl bg-white p-6 shadow"
                            >
                                <h3 className="text-xl font-semibold">
                                    {service.name}
                                </h3>

                                <p className="mt-3 text-gray-600">
                                    Price: ₹{service.price}
                                </p>

                                <button
                                    onClick={() => handleEdit(service)}
                                    className="mt-4 rounded-lg bg-yellow-500 px-4 py-2 text-white hover:bg-yellow-600"
                                >
                                    Edit
                                </button>

                                <button
    onClick={() => handleDelete(service._id)}
    className="ml-3 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
>
    Delete
</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageServices;
