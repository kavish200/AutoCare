
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Warehouse,
    Phone,
    MapPin,
    Pencil,
    Save,
    X,
    Plus,
    ShieldCheck,
    ShieldAlert,
    ShieldX,
    Clock3,
    Wrench,
    CalendarDays,
    ArrowUpRight,
    LoaderCircle,
    AlertCircle,
    CircleCheck,
    RefreshCw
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
    phone: "",
    address: ""
};

const statusConfig = {
    APPROVED: {
        title: "Garage Approved",
        description: "Your garage is approved and eligible to receive customer bookings.",
        color: "bg-emerald-50 text-emerald-700",
        icon: ShieldCheck
    },
    PENDING: {
        title: "Approval Pending",
        description: "Your garage registration is awaiting administrator approval.",
        color: "bg-amber-50 text-amber-700",
        icon: Clock3
    },
    REJECTED: {
        title: "Registration Rejected",
        description: "Your garage registration has been rejected by the administrator.",
        color: "bg-red-50 text-red-700",
        icon: ShieldX
    },
    SUSPENDED: {
        title: "Garage Suspended",
        description: "Your garage cannot receive new customer bookings while suspended.",
        color: "bg-red-50 text-red-700",
        icon: ShieldAlert
    }
};

const MyGarage = () => {

    const [user, setUser] = useState(null);
    const [garage, setGarage] = useState(null);

    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [fetchError, setFetchError] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [formData, setFormData] = useState({
        ...emptyForm
    });

    // Synchronize garage details and form
    const applyGarage = (garageData) => {

        setGarage(garageData || null);

        setFormData(
            garageData
                ? {
                    name: garageData.name || "",
                    phone: String(garageData.phone ?? ""),
                    address: garageData.address || ""
                }
                : { ...emptyForm }
        );
    };

    // Fetch garage details
    const fetchGarage = async () => {

        try {
            setLoading(true);
            setFetchError("");

            const response = await api.get(
                "/garage/getGarage",
                getConfig()
            );

            applyGarage(response.data.garage);

            return true;

        } catch (err) {

            if (err.response?.status === 404) {

                applyGarage(null);
                return true;

            }

            console.error("Error fetching garage:", err);

            setFetchError(
                err.response?.data?.message ||
                "Unable to fetch garage information."
            );

            return false;

        } finally {
            setLoading(false);
        }
    };

    // Fetch initial information
    useEffect(() => {

        fetchGarage();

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

        if (!message) return;

        const timer = setTimeout(() => {
            setMessage("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [message]);

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: name === "phone"
                ? value.replace(/\D/g, "").slice(0, 10)
                : value
        }));

        setError("");
    };

    // Enable edit mode
    const handleEdit = () => {

        applyGarage(garage);

        setEditing(true);
        setMessage("");
        setError("");
    };

    // Cancel editing
    const handleCancel = () => {

        applyGarage(garage);

        setEditing(false);
        setError("");
    };

    // Check if any information has changed
    const hasChanges =
        formData.name.trim() !== (garage?.name || "") ||
        formData.phone !== String(garage?.phone ?? "") ||
        formData.address.trim() !== (garage?.address || "");

    // Register or update garage
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (submitting || loading || fetchError) return;

        if (garage && (!editing || !hasChanges)) return;

        setMessage("");
        setError("");

        const name = formData.name.trim();
        const phone = formData.phone.trim();
        const address = formData.address.trim();

        // Frontend validation
        if (name.length < 3 || name.length > 100) {

            setError(
                "Garage name must contain between 3 and 100 characters."
            );

            return;
        }

        if (!/^[1-9]\d{9}$/.test(phone)) {

            setError("Please enter a valid 10-digit phone number.");

            return;
        }

        if (address.length < 5 || address.length > 500) {

            setError(
                "Garage address must contain between 5 and 500 characters."
            );

            return;
        }

        const payload = {
            name,
            phone: Number(phone),
            address
        };

        const isUpdate = Boolean(garage);

        try {

            setSubmitting(true);

            const response = isUpdate
                ? await api.put(
                    `/garage/updateGarage/${garage._id}`,
                    payload,
                    getConfig()
                )
                : await api.post(
                    "/garage/create",
                    payload,
                    getConfig()
                );

            const updatedGarage =
                response.data.updatedGarage ||
                response.data.garage ||
                response.data.createdGarage;

            if (updatedGarage?._id) {

                applyGarage(updatedGarage);

            } else {

                const refreshed = await fetchGarage();

                if (!refreshed) {
                    setEditing(false);
                    setMessage(
                        "Garage saved. Please refresh to view the latest details."
                    );
                    return;
                }
            }

            setEditing(false);

            setMessage(
                isUpdate
                    ? "Garage updated successfully!"
                    : "Garage registered successfully!"
            );

        } catch (err) {

            console.error("Garage save error:", err);

            setError(
                err.response?.data?.message ||
                (
                    isUpdate
                        ? "Unable to update garage."
                        : "Unable to register garage."
                )
            );

        } finally {
            setSubmitting(false);
        }
    };

    const currentStatus = statusConfig[garage?.status] || {
        title: "Status Unavailable",
        description: "Refresh the page to check your garage registration status.",
        color: "bg-gray-100 text-gray-600",
        icon: AlertCircle
    };

    const StatusIcon = currentStatus.icon;

    const inputClass =
        "w-full min-w-0 rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-purple-100 read-only:bg-gray-50 read-only:text-gray-600 disabled:opacity-60 transition-colors";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-700";

    const quickActions = [
        {
            title: "Manage Services",
            description: "Manage your available garage services.",
            icon: Wrench,
            path: "/garage/services"
        },
        {
            title: "Manage Bookings",
            description: "Review your customer appointments.",
            icon: CalendarDays,
            path: "/garage/bookings"
        }
    ];

    return (

        <DashboardLayout role="garageManager" user={user}>

            <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0">

                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                            My Garage
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Manage your garage information and registration status.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={fetchGarage}
                        disabled={loading || submitting || editing}
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-purple-50 hover:text-primary disabled:opacity-50"
                    >

                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />

                        Refresh

                    </button>

                </div>

                {/* Success Message */}
                {message && (

                    <div
                        role="status"
                        className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                    >

                        <CircleCheck size={20} className="shrink-0" />

                        <p className="min-w-0 flex-1 break-words">
                            {message}
                        </p>

                        <button
                            type="button"
                            aria-label="Dismiss message"
                            onClick={() => setMessage("")}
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
                            Loading garage information...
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
                            onClick={fetchGarage}
                            className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>

                    </div>

                ) : (

                    <>

                        {/* Garage Overview */}
                        {garage ? (

                            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                                {/* Cover */}
                                <div className="relative overflow-hidden bg-linear-to-r from-purple-800 via-purple-600 to-purple-400 px-5 py-8 sm:px-8 sm:py-10">

                                    <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-white/10" />

                                    <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-white/10" />

                                    <div className="relative">

                                        <p className="text-xs font-semibold tracking-widest text-purple-200">
                                            AUTOCARE BUSINESS
                                        </p>

                                        <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white">
                                            Your Garage Workspace
                                        </h2>

                                    </div>

                                </div>

                                {/* Garage Details */}
                                <div className="flex flex-col items-center gap-4 px-5 py-6 text-center sm:flex-row sm:px-8 sm:text-left">

                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-purple-100 bg-purple-50 text-primary">

                                        <Warehouse size={36} />

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <h2 className="break-words text-xl sm:text-2xl font-bold text-gray-900">

                                            {garage.name || "Unnamed Garage"}

                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Registered Garage
                                        </p>

                                        <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${currentStatus.color}`}>

                                            <StatusIcon size={15} />

                                            {garage.status || "UNKNOWN"}

                                        </span>

                                    </div>

                                </div>

                            </section>

                        ) : (

                            /* New Garage Registration */
                            <section className="rounded-2xl border border-purple-100 bg-purple-50 p-5 sm:p-8">

                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-primary">

                                        <Warehouse size={32} />

                                    </div>

                                    <div className="min-w-0">

                                        <h2 className="text-xl font-bold text-gray-900">
                                            Welcome to your garage workspace
                                        </h2>

                                        <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                            Register your garage to manage services and receive customer appointments after administrator approval.
                                        </p>

                                    </div>

                                </div>

                            </section>

                        )}

                        {/* Garage Information Form */}
                        <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                                <div className="min-w-0">

                                    <h2 className="text-lg font-bold text-gray-900">

                                        {garage
                                            ? "Garage Information"
                                            : "Register Your Garage"}

                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">

                                        {garage
                                            ? "View and update your business details."
                                            : "Enter your garage details to get started."}

                                    </p>

                                </div>

                                {garage && !editing && (

                                    <button
                                        type="button"
                                        onClick={handleEdit}
                                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-50 px-5 py-3 text-sm font-semibold text-primary hover:bg-purple-100"
                                    >

                                        <Pencil size={17} />

                                        Edit Garage

                                    </button>

                                )}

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
                                    disabled={submitting}
                                    className="min-w-0"
                                >

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">

                                        {/* Garage Name */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="garageName"
                                                className={labelClass}
                                            >
                                                Garage Name
                                            </label>

                                            <div className="relative">

                                                <Warehouse
                                                    size={18}
                                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                                />

                                                <input
                                                    id="garageName"
                                                    name="name"
                                                    type="text"
                                                    autoComplete="organization"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    readOnly={Boolean(garage) && !editing}
                                                    minLength={3}
                                                    maxLength={100}
                                                    required
                                                    placeholder="Enter garage name"
                                                    className={inputClass}
                                                />

                                            </div>

                                        </div>

                                        {/* Phone Number */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="garagePhone"
                                                className={labelClass}
                                            >
                                                Contact Number
                                            </label>

                                            <div className="relative">

                                                <Phone
                                                    size={18}
                                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                                />

                                                <input
                                                    id="garagePhone"
                                                    name="phone"
                                                    type="tel"
                                                    inputMode="numeric"
                                                    autoComplete="tel-national"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    readOnly={Boolean(garage) && !editing}
                                                    maxLength={10}
                                                    required
                                                    placeholder="Enter 10-digit number"
                                                    className={inputClass}
                                                />

                                            </div>

                                        </div>

                                        {/* Garage Address */}
                                        <div className="min-w-0 sm:col-span-2">

                                            <label
                                                htmlFor="garageAddress"
                                                className={labelClass}
                                            >
                                                Garage Address
                                            </label>

                                            <div className="relative">

                                                <MapPin
                                                    size={18}
                                                    className="pointer-events-none absolute left-3.5 top-3.5 text-gray-400"
                                                />

                                                <textarea
                                                    id="garageAddress"
                                                    name="address"
                                                    autoComplete="street-address"
                                                    value={formData.address}
                                                    onChange={handleChange}
                                                    readOnly={Boolean(garage) && !editing}
                                                    minLength={5}
                                                    maxLength={500}
                                                    rows={4}
                                                    required
                                                    placeholder="Enter complete garage address"
                                                    className={`${inputClass} resize-y`}
                                                />

                                            </div>

                                            {(!garage || editing) && (

                                                <p className="mt-2 text-right text-xs text-gray-400">

                                                    {formData.address.length}/500

                                                </p>

                                            )}

                                        </div>

                                    </div>

                                    {/* Form Actions */}
                                    {(!garage || editing) && (

                                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                            {garage && (

                                                <button
                                                    type="button"
                                                    onClick={handleCancel}
                                                    disabled={submitting}
                                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                                >

                                                    <X size={17} />

                                                    Cancel

                                                </button>

                                            )}

                                            <button
                                                type="submit"
                                                disabled={
                                                    submitting ||
                                                    (Boolean(garage) && !hasChanges)
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                                            >

                                                {submitting ? (

                                                    <>
                                                        <LoaderCircle
                                                            size={18}
                                                            className="animate-spin"
                                                        />

                                                        Please wait...
                                                    </>

                                                ) : garage ? (

                                                    <>
                                                        <Save size={17} />

                                                        Save Changes
                                                    </>

                                                ) : (

                                                    <>
                                                        <Plus size={18} />

                                                        Register Garage
                                                    </>

                                                )}

                                            </button>

                                        </div>

                                    )}

                                </fieldset>

                            </form>

                        </section>

                        {/* Registration Status */}
                        <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                            <h2 className="mb-5 text-lg font-bold text-gray-900">
                                Registration Status
                            </h2>

                            {garage ? (

                                <div className={`flex items-start gap-3 rounded-xl p-4 ${currentStatus.color}`}>

                                    <StatusIcon
                                        size={25}
                                        className="shrink-0"
                                    />

                                    <div className="min-w-0 flex-1">

                                        <h3 className="text-sm font-semibold">

                                            {currentStatus.title}

                                        </h3>

                                        <p className="mt-1 text-xs sm:text-sm leading-relaxed">

                                            {currentStatus.description}

                                        </p>

                                    </div>

                                </div>

                            ) : (

                                <div className="flex items-start gap-3 rounded-xl bg-purple-50 p-4 text-primary">

                                    <Clock3
                                        size={23}
                                        className="shrink-0"
                                    />

                                    <div className="min-w-0">

                                        <h3 className="text-sm font-semibold">
                                            Administrator Approval Required
                                        </h3>

                                        <p className="mt-1 text-xs sm:text-sm leading-relaxed">
                                            After registration, your garage will be reviewed by an administrator before customers can book services.
                                        </p>

                                    </div>

                                </div>

                            )}

                        </section>

                        {/* Quick Actions */}
                        {garage && (

                            <section>

                                <h2 className="mb-4 text-lg font-bold text-gray-900">
                                    Quick Actions
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                    {quickActions.map(action => {

                                        const Icon = action.icon;

                                        return (

                                            <Link
                                                key={action.title}
                                                to={action.path}
                                                className="group flex min-w-0 items-start gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-sm hover:border-purple-200 hover:shadow-md transition-all"
                                            >

                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">

                                                    <Icon size={24} />

                                                </div>

                                                <div className="min-w-0 flex-1">

                                                    <h3 className="text-sm font-bold text-gray-900 group-hover:text-primary">

                                                        {action.title}

                                                    </h3>

                                                    <p className="mt-1 text-xs leading-relaxed text-gray-500">

                                                        {action.description}

                                                    </p>

                                                </div>

                                                <ArrowUpRight
                                                    size={18}
                                                    className="shrink-0 text-gray-400 group-hover:text-primary"
                                                />

                                            </Link>

                                        );
                                    })}

                                </div>

                            </section>

                        )}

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

export default MyGarage;
