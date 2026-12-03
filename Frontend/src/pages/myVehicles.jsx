
import { useEffect, useState, useRef } from "react";

import {
    CarFront,
    Plus,
    Pencil,
    Trash2,
    CalendarDays,
    Fuel,
    X,
    LoaderCircle,
    CircleCheck,
    AlertCircle
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const emptyForm = {
    registrationNumber: "",
    brand: "",
    model: "",
    year: "",
    fuelType: ""
};

const MyVehicles = () => {

    const [user, setUser] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [fetchError, setFetchError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingVehicleId, setEditingVehicleId] = useState(null);
    const [formData, setFormData] = useState({ ...emptyForm });

    const formRef = useRef(null);

    const getConfig = () => ({
        headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`
        }
    });

    // Fetch vehicles
    const fetchVehicles = async () => {
        try {
            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/vehicle/getVehicles",
                getConfig()
            );

            setVehicles(response.data.vehicles || []);

        } catch (err) {
            console.error("Error fetching vehicles:", err);

            setFetchError(
                err.response?.data?.message ||
                "Unable to fetch vehicles."
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch customer information
    useEffect(() => {

        fetchVehicles();

        const fetchUser = async () => {
            try {
                const response = await api.get(
                    "/auth/getMe",
                    getConfig()
                );

                setUser(response.data.user);

            } catch (err) {
                console.error("Error fetching user:", err);
            }
        };

        fetchUser();

    }, []);

    // Automatically dismiss success message
    useEffect(() => {
        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [success]);

    // Scroll to form when opened
    useEffect(() => {
        if (showForm) {
            formRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [showForm, editingVehicleId]);

    // Open add vehicle form
    const openAddForm = () => {
        setEditingVehicleId(null);
        setFormData({ ...emptyForm });
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // Close and reset form
    const closeForm = () => {
        setShowForm(false);
        setEditingVehicleId(null);
        setFormData({ ...emptyForm });
        setError("");
    };

    // Open edit vehicle form
    const handleEditVehicle = (vehicle) => {

        setEditingVehicleId(vehicle._id);

        setFormData({
            registrationNumber: vehicle.registrationNumber,
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year || "",
            fuelType: vehicle.fuelType
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: name === "registrationNumber"
                ? value.toUpperCase()
                : value
        }));
    };

    // Create or update vehicle
    const handleSaveVehicle = async (e) => {

        e.preventDefault();

        if (saving || deletingId) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const vehicleData = {
                ...formData,
                registrationNumber: formData.registrationNumber.trim(),
                brand: formData.brand.trim(),
                model: formData.model.trim(),
                year: formData.year
                    ? Number(formData.year)
                    : undefined
            };

            if (editingVehicleId) {

                const response = await api.put(
                    `/vehicle/updateVehicle/${editingVehicleId}`,
                    vehicleData,
                    getConfig()
                );

                const updatedVehicle =
                    response.data.updatedVehicle ||
                    response.data.vehicle;

                if (updatedVehicle?._id) {
                    setVehicles(prev =>
                        prev.map(vehicle =>
                            vehicle._id === editingVehicleId
                                ? updatedVehicle
                                : vehicle
                        )
                    );
                } else {
                    await fetchVehicles();
                }

                setSuccess("Vehicle updated successfully!");

            } else {

                const response = await api.post(
                    "/vehicle/createVehicle",
                    vehicleData,
                    getConfig()
                );

                if (response.data.vehicle?._id) {
                    setVehicles(prev => [
                        ...prev,
                        response.data.vehicle
                    ]);
                } else {
                    await fetchVehicles();
                }

                setSuccess("Vehicle added successfully!");
            }

            closeForm();

        } catch (err) {

            console.error("Error saving vehicle:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save vehicle."
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete vehicle
    const handleDeleteVehicle = async (vehicleId) => {

        if (deletingId || saving) return;

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this vehicle?"
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(vehicleId);
            setError("");
            setSuccess("");

            await api.delete(
                `/vehicle/deleteVehicle/${vehicleId}`,
                getConfig()
            );

            setVehicles(prev =>
                prev.filter(vehicle =>
                    vehicle._id !== vehicleId
                )
            );

            if (editingVehicleId === vehicleId) {
                closeForm();
            }

            setSuccess("Vehicle deleted successfully!");

        } catch (err) {

            console.error("Error deleting vehicle:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete vehicle."
            );

        } finally {
            setDeletingId(null);
        }
    };

    const inputClass =
        "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-purple-100 transition-colors disabled:bg-gray-50";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-700";

    const isBusy = saving || Boolean(deletingId);

    return (

        <DashboardLayout role="customer" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            My Vehicles
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Manage your registered vehicles in one place.
                        </p>

                    </div>

                    <button
                        type="button"
                        disabled={isBusy || loading || Boolean(fetchError)}
                        onClick={showForm ? closeForm : openAddForm}
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50"
                    >
                        {showForm ? (
                            <X size={19} />
                        ) : (
                            <Plus size={19} />
                        )}

                        {showForm ? "Close Form" : "Add Vehicle"}

                    </button>

                </div>

                {/* Success Message */}
                {success && (
                    <div
                        role="status"
                        className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                    >
                        <CircleCheck size={20} className="shrink-0" />

                        <p className="flex-1 break-words">
                            {success}
                        </p>

                        <button
                            type="button"
                            aria-label="Dismiss success message"
                            onClick={() => setSuccess("")}
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <AlertCircle size={20} className="shrink-0" />

                        <p className="flex-1 break-words">
                            {error}
                        </p>

                        <button
                            type="button"
                            aria-label="Dismiss error message"
                            onClick={() => setError("")}
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

                {/* Vehicle Form */}
                {showForm && (

                    <section
                        ref={formRef}
                        className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm"
                    >

                        <div className="mb-6 flex items-start gap-3">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">
                                {editingVehicleId ? (
                                    <Pencil size={22} />
                                ) : (
                                    <CarFront size={24} />
                                )}
                            </div>

                            <div className="min-w-0">

                                <h2 className="text-lg font-bold text-gray-900">
                                    {editingVehicleId
                                        ? "Edit Vehicle"
                                        : "Register a New Vehicle"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Enter your vehicle information below.
                                </p>

                            </div>

                        </div>

                        <form onSubmit={handleSaveVehicle}>

                            <fieldset disabled={isBusy}>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                    {/* Registration Number */}
                                    <div>
                                        <label
                                            htmlFor="registrationNumber"
                                            className={labelClass}
                                        >
                                            Registration Number
                                            <span className="text-red-500"> *</span>
                                        </label>

                                        <input
                                            id="registrationNumber"
                                            name="registrationNumber"
                                            type="text"
                                            placeholder="e.g. MP09AB1234"
                                            value={formData.registrationNumber}
                                            onChange={handleChange}
                                            className={inputClass}
                                            minLength={5}
                                            maxLength={15}
                                            required
                                        />
                                    </div>

                                    {/* Brand */}
                                    <div>
                                        <label
                                            htmlFor="brand"
                                            className={labelClass}
                                        >
                                            Brand
                                            <span className="text-red-500"> *</span>
                                        </label>

                                        <input
                                            id="brand"
                                            name="brand"
                                            type="text"
                                            placeholder="e.g. Hyundai"
                                            value={formData.brand}
                                            onChange={handleChange}
                                            className={inputClass}
                                            maxLength={50}
                                            required
                                        />
                                    </div>

                                    {/* Model */}
                                    <div>
                                        <label
                                            htmlFor="model"
                                            className={labelClass}
                                        >
                                            Model
                                            <span className="text-red-500"> *</span>
                                        </label>

                                        <input
                                            id="model"
                                            name="model"
                                            type="text"
                                            placeholder="e.g. Creta"
                                            value={formData.model}
                                            onChange={handleChange}
                                            className={inputClass}
                                            maxLength={50}
                                            required
                                        />
                                    </div>

                                    {/* Manufacturing Year */}
                                    <div>
                                        <label
                                            htmlFor="year"
                                            className={labelClass}
                                        >
                                            Manufacturing Year
                                            <span className="ml-1 text-xs text-gray-400">
                                                (Optional)
                                            </span>
                                        </label>

                                        <input
                                            id="year"
                                            name="year"
                                            type="number"
                                            placeholder="e.g. 2025"
                                            value={formData.year}
                                            onChange={handleChange}
                                            className={inputClass}
                                            min={1900}
                                            max={new Date().getFullYear() + 1}
                                        />
                                    </div>

                                    {/* Fuel Type */}
                                    <div>
                                        <label
                                            htmlFor="fuelType"
                                            className={labelClass}
                                        >
                                            Fuel Type
                                            <span className="text-red-500"> *</span>
                                        </label>

                                        <select
                                            id="fuelType"
                                            name="fuelType"
                                            value={formData.fuelType}
                                            onChange={handleChange}
                                            className={inputClass}
                                            required
                                        >
                                            <option value="">
                                                Select Fuel Type
                                            </option>

                                            {[
                                                "Petrol",
                                                "Diesel",
                                                "CNG",
                                                "Electric",
                                                "Hybrid"
                                            ].map(fuel => (
                                                <option key={fuel} value={fuel}>
                                                    {fuel}
                                                </option>
                                            ))}

                                        </select>
                                    </div>

                                </div>

                                {/* Form Buttons */}
                                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={isBusy}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
                                    >
                                        {saving ? (
                                            <>
                                                <LoaderCircle
                                                    size={18}
                                                    className="animate-spin"
                                                />
                                                Saving...
                                            </>
                                        ) : (
                                            editingVehicleId
                                                ? "Update Vehicle"
                                                : "Add Vehicle"
                                        )}
                                    </button>

                                </div>

                            </fieldset>

                        </form>

                    </section>

                )}

                {/* Vehicle List Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-lg font-bold text-gray-900">
                        Registered Vehicles
                    </h2>

                    {!loading && !fetchError && (
                        <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">
                            {vehicles.length} {vehicles.length === 1 ? "Vehicle" : "Vehicles"}
                        </span>
                    )}

                </div>

                {/* Vehicle List */}
                {loading ? (

                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white py-16">

                        <LoaderCircle
                            size={32}
                            className="animate-spin text-primary"
                        />

                        <p className="text-sm text-gray-500">
                            Loading your vehicles...
                        </p>

                    </div>

                ) : fetchError ? (

                    <div className="rounded-2xl border border-red-200 bg-white p-6 text-center">

                        <AlertCircle
                            size={30}
                            className="mx-auto mb-3 text-red-500"
                        />

                        <p className="text-sm text-red-600">
                            {fetchError}
                        </p>

                        <button
                            onClick={fetchVehicles}
                            className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>

                    </div>

                ) : vehicles.length === 0 ? (

                    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

                        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-primary">
                            <CarFront size={38} strokeWidth={1.5} />
                        </div>

                        <h3 className="text-xl font-bold text-gray-900">
                            No vehicles registered yet
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                            Add your first vehicle to start booking services and managing your appointments.
                        </p>

                        <button
                            onClick={openAddForm}
                            disabled={isBusy}
                            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
                        >
                            <Plus size={18} />
                            Add Your First Vehicle
                        </button>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">

                        {vehicles.map(vehicle => (

                            <article
                                key={vehicle._id}
                                className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:border-purple-200 hover:shadow-md transition-all duration-200"
                            >

                                {/* Vehicle Icon and Fuel Type */}
                                <div className="flex items-center justify-between gap-3">

                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-primary">
                                        <CarFront size={29} strokeWidth={1.7} />
                                    </div>

                                    <span className="inline-flex min-w-0 items-center gap-1.5 rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-primary">

                                        <Fuel size={14} className="shrink-0" />

                                        <span className="break-words">
                                            {vehicle.fuelType}
                                        </span>

                                    </span>

                                </div>

                                {/* Brand and Model */}
                                <div className="mt-5">

                                    <p className="break-words text-sm font-medium text-gray-500">
                                        {vehicle.brand}
                                    </p>

                                    <h3 className="mt-1 break-words text-xl font-bold text-gray-900">
                                        {vehicle.model}
                                    </h3>

                                </div>

                                {/* Registration Number */}
                                <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50 p-4">

                                    <p className="text-xs text-gray-500">
                                        Registration Number
                                    </p>

                                    <p className="mt-1 break-all text-base font-bold tracking-wider text-gray-800">
                                        {vehicle.registrationNumber}
                                    </p>

                                </div>

                                {/* Manufacturing Year */}
                                <div className="my-5 flex flex-wrap items-center justify-between gap-2">

                                    <div className="flex items-center gap-2 text-gray-500">
                                        <CalendarDays size={17} />

                                        <span className="text-sm">
                                            Manufacturing Year
                                        </span>
                                    </div>

                                    <span className="text-sm font-semibold text-gray-800">
                                        {vehicle.year || "Not specified"}
                                    </span>

                                </div>

                                {/* Card Actions */}
                                <div className="mt-auto grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">

                                    <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleEditVehicle(vehicle)}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-purple-50 px-2 py-3 text-sm font-semibold text-primary hover:bg-purple-100 disabled:opacity-50"
                                    >
                                        <Pencil size={16} />
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleDeleteVehicle(vehicle._id)}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-2 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                                    >
                                        {deletingId === vehicle._id ? (
                                            <LoaderCircle
                                                size={16}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Trash2 size={16} />
                                        )}

                                        {deletingId === vehicle._id
                                            ? "Deleting..."
                                            : "Delete"}

                                    </button>

                                </div>

                            </article>

                        ))}

                        {/* Add New Vehicle Card */}
                        <button
                            type="button"
                            onClick={openAddForm}
                            disabled={isBusy}
                            className="group flex min-h-60 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-purple-200 bg-white/50 p-6 text-center hover:border-primary hover:bg-purple-50/50 transition-all disabled:opacity-50"
                        >

                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-primary group-hover:scale-105 transition-transform">
                                <Plus size={28} />
                            </div>

                            <h3 className="font-semibold text-primary">
                                Add a New Vehicle
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Expand your vehicle collection.
                            </p>

                        </button>

                    </div>

                )}

            </div>

        </DashboardLayout>
    );
};

export default MyVehicles;
