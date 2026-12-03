
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";

import {
    Wrench,
    IndianRupee,
    Plus,
    Pencil,
    Trash2,
    Search,
    X,
    Save,
    LoaderCircle,
    AlertCircle,
    CircleCheck,
    RefreshCw,
    Warehouse,
    ArrowRight
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

const emptyForm = {
    name: "",
    price: ""
};

const formatPrice = (price) => {
    return Number(price).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
};

const ManageServices = () => {

    const [user, setUser] = useState(null);
    const [services, setServices] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [hasGarage, setHasGarage] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [searchQuery, setSearchQuery] = useState("");

    const [fetchError, setFetchError] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [formData, setFormData] = useState({
        ...emptyForm
    });

    const formRef = useRef(null);

    const isBusy = submitting || Boolean(deletingId);

    // Fetch garage and services
    const fetchServices = async () => {

        try {

            setLoading(true);
            setFetchError("");
            setHasGarage(null);

            const config = getConfig();

            // Check whether manager has registered a garage
            const garageResponse = await api.get(
                "/garage/getGarage",
                config
            );

            if (!garageResponse.data.garage) {

                setHasGarage(false);
                setServices([]);
                return;
            }

            setHasGarage(true);

            const response = await api.get(
                "/service/getServices",
                config
            );

            setServices(response.data.services || []);

        } catch (err) {

            console.error("Error fetching services:", err);

            // Only a missing garage should display registration state
            if (
                err.response?.status === 404 &&
                err.config?.url === "/garage/getGarage"
            ) {

                setHasGarage(false);
                setServices([]);

            } else {

                setFetchError(
                    err.response?.data?.message ||
                    "Unable to load your services."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    // Fetch initial information
    useEffect(() => {

        fetchServices();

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

    // Automatically dismiss success messages
    useEffect(() => {

        if (!message) return;

        const timer = setTimeout(() => {
            setMessage("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [message]);

    // Scroll to form when opened
    useEffect(() => {

        if (showForm) {

            formRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

    }, [showForm, editingId]);

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        setError("");
    };

    // Open add service form
    const handleAdd = () => {

        if (isBusy) return;

        setEditingId(null);
        setFormData({ ...emptyForm });
        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Open edit service form
    const handleEdit = (service) => {

        if (isBusy) return;

        setEditingId(service._id);

        setFormData({
            name: service.name,
            price: String(service.price)
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Close form and reset values
    const handleCancel = () => {

        setShowForm(false);
        setEditingId(null);
        setFormData({ ...emptyForm });
        setError("");
    };

    // Create or update service
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (isBusy || loading || fetchError || !hasGarage) {
            return;
        }

        setError("");
        setMessage("");

        const name = formData.name.trim();
        const price = Number(formData.price);

        // Validate service name
        if (name.length < 3 || name.length > 100) {

            setError(
                "Service name must contain between 3 and 100 characters."
            );

            return;
        }

        // Validate service price
        if (
            formData.price.trim() === "" ||
            !Number.isFinite(price) ||
            price < 0 ||
            price > 1000000
        ) {

            setError(
                "Enter a valid price between ₹0 and ₹10,00,000."
            );

            return;
        }

        // Maximum two decimal places
        if (
            Math.abs(price * 100 - Math.round(price * 100)) > 0.000001
        ) {

            setError(
                "Price can contain a maximum of two decimal places."
            );

            return;
        }

        const payload = {
            name,
            price
        };

        const isEditing = Boolean(editingId);

        try {

            setSubmitting(true);

            const response = isEditing
                ? await api.put(
                    `/service/updateService/${editingId}`,
                    payload,
                    getConfig()
                )
                : await api.post(
                    "/service/createServices",
                    payload,
                    getConfig()
                );

            const savedService =
                response.data.service ||
                response.data.updatedService ||
                response.data.createdService;

            if (savedService?._id) {

                if (isEditing) {

                    setServices(prev =>
                        prev.map(service =>
                            service._id === editingId
                                ? savedService
                                : service
                        )
                    );

                } else {

                    setServices(prev => [
                        ...prev,
                        savedService
                    ]);
                }

            } else {

                await fetchServices();
            }

            handleCancel();
            setSearchQuery("");

            setMessage(
                isEditing
                    ? "Service updated successfully!"
                    : "Service added successfully!"
            );

        } catch (err) {

            console.error("Error saving service:", err);

            setError(
                err.response?.data?.message ||
                (
                    isEditing
                        ? "Unable to update service."
                        : "Unable to add service."
                )
            );

        } finally {
            setSubmitting(false);
        }
    };

    // Delete service
    const handleDelete = async (service) => {

        if (isBusy || loading) return;

        const confirmDelete = window.confirm(
            `Are you sure you want to delete "${service.name}"?`
        );

        if (!confirmDelete) return;

        setError("");
        setMessage("");
        setDeletingId(service._id);

        try {

            await api.delete(
                `/service/deleteService/${service._id}`,
                getConfig()
            );

            setServices(prev =>
                prev.filter(item => item._id !== service._id)
            );

            if (editingId === service._id) {
                handleCancel();
            }

            setMessage("Service deleted successfully!");

        } catch (err) {

            console.error("Error deleting service:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete service."
            );

        } finally {
            setDeletingId(null);
        }
    };

    // Search services
    const filteredServices = services.filter(service =>
        service.name
            ?.toLowerCase()
            .includes(searchQuery.trim().toLowerCase())
    );

    // Calculate statistics
    const totalServices = services.length;

    const averagePrice = totalServices > 0
        ? services.reduce(
            (total, service) => total + Number(service.price),
            0
        ) / totalServices
        : 0;

    const stats = [
        {
            title: "Total Services",
            value: totalServices,
            icon: Wrench,
            color: "bg-purple-50 text-primary",
            description: "Services in your catalogue"
        },
        {
            title: "Average Service Price",
            value: formatPrice(averagePrice),
            icon: IndianRupee,
            color: "bg-emerald-50 text-emerald-600",
            description: "Average listed price"
        }
    ];

    const inputClass =
        "w-full min-w-0 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-purple-100 disabled:opacity-60 transition-colors";

    return (

        <DashboardLayout role="garageManager" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            Manage Services
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Manage your garage service catalogue and pricing.
                        </p>

                    </div>

                    {!loading && !fetchError && hasGarage && (

                        <button
                            type="button"
                            onClick={showForm ? handleCancel : handleAdd}
                            disabled={isBusy}
                            className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
                        >

                            {showForm ? (
                                <X size={19} />
                            ) : (
                                <Plus size={19} />
                            )}

                            {showForm ? "Close Form" : "Add Service"}

                        </button>

                    )}

                </div>

                {/* Success Message */}
                {message && (

                    <div
                        role="status"
                        className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                    >

                        <CircleCheck
                            size={20}
                            className="shrink-0"
                        />

                        <p className="min-w-0 flex-1 break-words">
                            {message}
                        </p>

                        <button
                            type="button"
                            aria-label="Dismiss success message"
                            onClick={() => setMessage("")}
                        >
                            <X size={18} />
                        </button>

                    </div>

                )}

                {/* Error Message */}
                {error && !showForm && (

                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >

                        <AlertCircle
                            size={20}
                            className="shrink-0"
                        />

                        <p className="min-w-0 flex-1 break-words">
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

                {/* Loading State */}
                {loading ? (

                    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white py-20">

                        <LoaderCircle
                            size={32}
                            className="animate-spin text-primary"
                        />

                        <p className="text-sm text-gray-500">
                            Loading your services...
                        </p>

                    </div>

                ) : fetchError ? (

                    /* Fetch Error */
                    <div
                        role="alert"
                        className="rounded-2xl border border-red-200 bg-white p-6 text-center"
                    >

                        <AlertCircle
                            size={32}
                            className="mx-auto mb-3 text-red-500"
                        />

                        <p className="break-words text-sm text-red-600">
                            {fetchError}
                        </p>

                        <button
                            type="button"
                            onClick={fetchServices}
                            className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>

                    </div>

                ) : !hasGarage ? (

                    /* Garage Registration Required */
                    <section className="rounded-2xl border border-purple-100 bg-purple-50 p-6 sm:p-10 text-center">

                        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-primary">

                            <Warehouse size={36} />

                        </div>

                        <h2 className="text-xl font-bold text-gray-900">
                            Register your garage first
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
                            You need a registered garage before you can add services to your catalogue.
                        </p>

                        <Link
                            to="/garage/profile"
                            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                        >

                            Register Garage

                            <ArrowRight size={18} />

                        </Link>

                    </section>

                ) : (

                    <>

                        {/* Statistics */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            {stats.map(stat => {

                                const Icon = stat.icon;

                                return (

                                    <div
                                        key={stat.title}
                                        className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm"
                                    >

                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>

                                            <Icon size={24} />

                                        </div>

                                        <h3 className="mt-4 text-sm font-medium text-gray-500">
                                            {stat.title}
                                        </h3>

                                        <p className="mt-1 break-words text-2xl sm:text-3xl font-bold text-gray-900">
                                            {stat.value}
                                        </p>

                                        <p className="mt-2 text-xs text-gray-400">
                                            {stat.description}
                                        </p>

                                    </div>

                                );
                            })}

                        </div>

                        {/* Add or Edit Form */}
                        {showForm && (

                            <section
                                ref={formRef}
                                className="scroll-mt-28 rounded-2xl border border-purple-200 bg-white p-4 sm:p-6 shadow-sm"
                            >

                                <div className="mb-6 flex items-start justify-between gap-3">

                                    <div className="min-w-0">

                                        <h2 className="text-lg font-bold text-gray-900">

                                            {editingId
                                                ? "Edit Service"
                                                : "Add New Service"}

                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">

                                            {editingId
                                                ? "Update your service details and pricing."
                                                : "Add a new service to your garage catalogue."}

                                        </p>

                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={isBusy}
                                        aria-label="Close service form"
                                        className="shrink-0 rounded-lg bg-gray-100 p-2 text-gray-500 hover:bg-purple-100 hover:text-primary disabled:opacity-50"
                                    >

                                        <X size={20} />

                                    </button>

                                </div>

                                {/* Form Error */}
                                {error && (

                                    <div
                                        role="alert"
                                        className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                                    >

                                        <AlertCircle
                                            size={19}
                                            className="shrink-0"
                                        />

                                        <p className="min-w-0 break-words">
                                            {error}
                                        </p>

                                    </div>

                                )}

                                <form onSubmit={handleSubmit}>

                                    <fieldset
                                        disabled={isBusy}
                                        className="min-w-0"
                                    >

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                            {/* Service Name */}
                                            <div className="min-w-0">

                                                <label
                                                    htmlFor="serviceName"
                                                    className="mb-2 block text-sm font-medium text-gray-700"
                                                >
                                                    Service Name
                                                </label>

                                                <input
                                                    id="serviceName"
                                                    name="name"
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    minLength={3}
                                                    maxLength={100}
                                                    required
                                                    placeholder="e.g. General Service"
                                                    className={inputClass}
                                                />

                                            </div>

                                            {/* Service Price */}
                                            <div className="min-w-0">

                                                <label
                                                    htmlFor="servicePrice"
                                                    className="mb-2 block text-sm font-medium text-gray-700"
                                                >
                                                    Service Price
                                                </label>

                                                <div className="relative">

                                                    <IndianRupee
                                                        size={18}
                                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                                    />

                                                    <input
                                                        id="servicePrice"
                                                        name="price"
                                                        type="number"
                                                        inputMode="decimal"
                                                        value={formData.price}
                                                        onChange={handleChange}
                                                        min="0"
                                                        max="1000000"
                                                        step="0.01"
                                                        required
                                                        placeholder="Enter price"
                                                        className={`${inputClass} pl-11`}
                                                    />

                                                </div>

                                                <p className="mt-2 text-xs text-gray-400">
                                                    Enter the service price in INR.
                                                </p>

                                            </div>

                                        </div>

                                        {/* Form Buttons */}
                                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                            <button
                                                type="button"
                                                onClick={handleCancel}
                                                disabled={isBusy}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                            >

                                                <X size={17} />

                                                Cancel

                                            </button>

                                            <button
                                                type="submit"
                                                disabled={isBusy}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                                            >

                                                {submitting ? (

                                                    <>
                                                        <LoaderCircle
                                                            size={18}
                                                            className="animate-spin"
                                                        />

                                                        Saving...
                                                    </>

                                                ) : editingId ? (

                                                    <>
                                                        <Save size={18} />

                                                        Save Changes
                                                    </>

                                                ) : (

                                                    <>
                                                        <Plus size={18} />

                                                        Add Service
                                                    </>

                                                )}

                                            </button>

                                        </div>

                                    </fieldset>

                                </form>

                            </section>

                        )}

                        {/* Service Catalogue */}
                        <section>

                            <div className="mb-4">

                                <h2 className="text-lg font-bold text-gray-900">
                                    Your Services
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Browse and manage your registered services.
                                </p>

                            </div>

                            {/* Search and Refresh */}
                            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-3 sm:flex-row">

                                <div className="relative min-w-0 flex-1">

                                    <Search
                                        size={19}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        type="search"
                                        aria-label="Search services"
                                        value={searchQuery}
                                        onChange={e =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Search by service name..."
                                        className={`${inputClass} pl-11`}
                                    />

                                </div>

                                <button
                                    type="button"
                                    onClick={fetchServices}
                                    disabled={isBusy || showForm}
                                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-purple-50 hover:text-primary disabled:opacity-50"
                                >

                                    <RefreshCw size={17} />

                                    Refresh

                                </button>

                            </div>

                            <p className="mb-4 text-xs sm:text-sm text-gray-500">

                                Showing {filteredServices.length} of {totalServices} services

                            </p>

                            {/* Empty State */}
                            {totalServices === 0 ? (

                                <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center">

                                    <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-purple-50 text-primary">

                                        <Wrench size={36} />

                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900">
                                        No services added yet
                                    </h3>

                                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                                        Add your first service to start building your garage service catalogue.
                                    </p>

                                    {!showForm && (

                                        <button
                                            type="button"
                                            onClick={handleAdd}
                                            disabled={isBusy}
                                            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                                        >

                                            <Plus size={18} />

                                            Add Your First Service

                                        </button>

                                    )}

                                </div>

                            ) : filteredServices.length === 0 ? (

                                /* No Search Results */
                                <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">

                                    <Search
                                        size={32}
                                        className="mx-auto mb-4 text-gray-300"
                                    />

                                    <h3 className="font-semibold text-gray-900">
                                        No matching services
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Try searching with a different service name.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        className="mt-4 text-sm font-semibold text-primary hover:underline"
                                    >
                                        Clear Search
                                    </button>

                                </div>

                            ) : (

                                /* Service Cards */
                                <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">

                                    {filteredServices.map(service => (

                                        <article
                                            key={service._id}
                                            className={`flex min-w-0 flex-col rounded-2xl border bg-white p-4 sm:p-6 shadow-sm hover:shadow-md transition-all ${
                                                editingId === service._id
                                                    ? "border-primary ring-2 ring-purple-100"
                                                    : "border-gray-200 hover:border-purple-200"
                                            }`}
                                        >

                                            {/* Service Icon */}
                                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-primary">

                                                <Wrench size={27} />

                                            </div>

                                            {/* Service Name */}
                                            <h3 className="mt-4 break-words text-lg font-bold text-gray-900">

                                                {service.name}

                                            </h3>

                                            {/* Price */}
                                            <div className="my-5 rounded-xl bg-gray-50 p-4">

                                                <p className="text-xs font-medium text-gray-500">
                                                    Service Price
                                                </p>

                                                <p className="mt-1 break-words text-2xl sm:text-3xl font-bold text-primary">

                                                    {formatPrice(service.price)}

                                                </p>

                                            </div>

                                            {/* Card Actions */}
                                            <div className="mt-auto grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">

                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(service)}
                                                    disabled={isBusy}
                                                    className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl bg-purple-50 px-3 py-3 text-sm font-semibold text-primary hover:bg-purple-100 disabled:opacity-50"
                                                >

                                                    <Pencil
                                                        size={16}
                                                        className="shrink-0"
                                                    />

                                                    Edit

                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(service)}
                                                    disabled={isBusy || showForm}
                                                    className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                                                >

                                                    {deletingId === service._id ? (

                                                        <LoaderCircle
                                                            size={16}
                                                            className="shrink-0 animate-spin"
                                                        />

                                                    ) : (

                                                        <Trash2
                                                            size={16}
                                                            className="shrink-0"
                                                        />

                                                    )}

                                                    {deletingId === service._id
                                                        ? "Deleting"
                                                        : "Delete"}

                                                </button>

                                            </div>

                                        </article>

                                    ))}

                                    {/* Add New Service Card */}
                                    {!searchQuery.trim() && !showForm && (

                                        <button
                                            type="button"
                                            onClick={handleAdd}
                                            disabled={isBusy}
                                            className="group flex min-h-64 min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/40 p-6 text-center hover:border-primary hover:bg-purple-50 disabled:opacity-50 transition-all"
                                        >

                                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-primary group-hover:scale-105 transition-transform">

                                                <Plus size={28} />

                                            </div>

                                            <h3 className="font-bold text-primary">
                                                Add New Service
                                            </h3>

                                            <p className="mt-2 text-xs leading-relaxed text-gray-500">
                                                Expand your service catalogue.
                                            </p>

                                        </button>

                                    )}

                                </div>

                            )}

                        </section>

                        {/* Footer */}
                        <p className="pb-2 text-center text-xs text-gray-400">
                            AutoCare · Garage Management System
                        </p>

                    </>

                )}

            </div>

        </DashboardLayout>
    );
};

export default ManageServices;
