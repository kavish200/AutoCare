import { useEffect, useState } from "react";
import api from "../services/api";

const MyGarage = () => {
    const [garage, setGarage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [message, setMessage] = useState("");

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

    const handleUpdate = async (e) => {
        e.preventDefault();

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
            setMessage(
                err.response?.data?.message || "Error updating garage."
            );
        }
    };

    if (loading) {
        return <p className="p-6">Loading garage details...</p>;
    }

    return (
        <div className="min-h-screen bg-slate-100 p-6">
            <h1 className="text-3xl font-bold text-gray-800">My Garage</h1>

            {message && (
                <p className="mt-4 text-blue-600">{message}</p>
            )}

            {garage && !editing ? (
                <div className="mt-6 max-w-xl rounded-xl bg-white p-6 shadow">
                    <h2 className="text-xl font-semibold">{garage.name}</h2>
                    <p className="mt-2">Phone: {garage.phone}</p>
                    <p className="mt-2">Address: {garage.address}</p>

                    <button
                        onClick={() => setEditing(true)}
                        className="mt-5 rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
                    >
                        Edit Garage
                    </button>
                </div>
            ) : garage && editing ? (
                <form
                    onSubmit={handleUpdate}
                    className="mt-6 max-w-xl space-y-4 rounded-xl bg-white p-6 shadow"
                >
                    <h2 className="text-xl font-semibold">Edit Garage</h2>

                    <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border p-3"
                        placeholder="Garage Name"
                    />

                    <input
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border p-3"
                        placeholder="Phone Number"
                    />

                    <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border p-3"
                        placeholder="Garage Address"
                    />

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className="rounded-lg bg-green-600 px-6 py-2 text-white"
                        >
                            Save Changes
                        </button>

                        <button
                            type="button"
                            onClick={() => setEditing(false)}
                            className="rounded-lg bg-gray-500 px-6 py-2 text-white"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <p className="mt-6 text-gray-600">
                    No garage registered yet.
                </p>
            )}
        </div>
    );
};

export default MyGarage;
