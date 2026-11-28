
import { useEffect, useState } from "react";
import api from "../services/api";

const MyGarage = () => {
    const [garage, setGarage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: ""
    });

    const fetchGarage = async () => {
        try {
            const token = localStorage.getItem("accessToken");

            const response = await api.get("/garage/getGarage", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setGarage(response.data.garage);

            setFormData({
                name: response.data.garage.name,
                phone: response.data.garage.phone,
                address: response.data.garage.address
            });

        } catch (err) {
            if (err.response?.status !== 404) {
                console.error("Error fetching garage:", err);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGarage();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Register New Garage
    const handleCreate = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setSubmitting(true);

        try {
            const token = localStorage.getItem("accessToken");

            const response = await api.post(
                "/garage/create",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const newGarage =
                response.data.garage ||
                response.data.createdGarage;

            if (newGarage) {
                setGarage(newGarage);
            } else {
                await fetchGarage();
            }

            setMessage("Garage registered successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Error registering garage."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Update Existing Garage
    const handleUpdate = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setSubmitting(true);

        try {
            const token = localStorage.getItem("accessToken");

            const response = await api.put(
                `/garage/updateGarage/${garage._id}`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setGarage(response.data.updatedGarage);
            setEditing(false);
            setMessage("Garage updated successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Error updating garage."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <p className="p-6">
                Loading garage details...
            </p>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 p-6">

            <h1 className="text-3xl font-bold text-gray-800">
                My Garage
            </h1>

            {message && (
                <p className="mt-4 text-green-600">
                    {message}
                </p>
            )}

            {error && (
                <p className="mt-4 text-red-600">
                    {error}
                </p>
            )}

            {/* Existing Garage Details */}
            {garage && !editing ? (
                <div className="mt-6 max-w-xl rounded-xl bg-white p-6 shadow">

                    <h2 className="text-xl font-semibold">
                        {garage.name}
                    </h2>

                    <p className="mt-2">
                        Phone: {garage.phone}
                    </p>

                    <p className="mt-2">
                        Address: {garage.address}
                    </p>

                    <button
                        onClick={() => {
                            setFormData({
                                name: garage.name,
                                phone: garage.phone,
                                address: garage.address
                            });
                            setEditing(true);
                            setMessage("");
                            setError("");
                        }}
                        className="mt-5 rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
                    >
                        Edit Garage
                    </button>
                </div>

            ) : (

                /* Registration or Edit Form */
                <form
                    onSubmit={garage ? handleUpdate : handleCreate}
                    className="mt-6 max-w-xl space-y-4 rounded-xl bg-white p-6 shadow"
                >

                    <h2 className="text-xl font-semibold text-gray-800">
                        {garage ? "Edit Garage" : "Register Your Garage"}
                    </h2>

                    <div>
                        <label className="mb-1 block font-medium">
                            Garage Name
                        </label>

                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border p-3"
                            placeholder="Enter Garage Name"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block font-medium">
                            Phone Number
                        </label>

                        <input
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border p-3"
                            placeholder="Enter Phone Number"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block font-medium">
                            Garage Address
                        </label>

                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            required
                            rows="3"
                            className="w-full rounded-lg border p-3"
                            placeholder="Enter Complete Garage Address"
                        />
                    </div>

                    <div className="flex gap-3">

                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            {submitting
                                ? "Please wait..."
                                : garage
                                    ? "Save Changes"
                                    : "Register Garage"}
                        </button>

                        {garage && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditing(false);
                                    setError("");
                                    setFormData({
                                        name: garage.name,
                                        phone: garage.phone,
                                        address: garage.address
                                    });
                                }}
                                className="rounded-lg bg-gray-500 px-6 py-2 text-white hover:bg-gray-600"
                            >
                                Cancel
                            </button>
                        )}

                    </div>
                </form>
            )}

        </div>
    );
};

export default MyGarage;
