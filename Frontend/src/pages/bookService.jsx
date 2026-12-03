
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    CarFront,
    Warehouse,
    Wrench,
    CalendarDays,
    Clock3,
    ClipboardList,
    CircleCheck,
    AlertCircle,
    LoaderCircle,
    ArrowRight,
    MapPin,
    Check,
    Plus
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/layout/DashboardLayout";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`
    }
});

const BookService = () => {

    const [user, setUser] = useState(null);

    const [vehicles, setVehicles] = useState([]);
    const [garages, setGarages] = useState([]);
    const [services, setServices] = useState([]);

    const [selectedVehicle, setSelectedVehicle] = useState("");
    const [selectedGarage, setSelectedGarage] = useState("");
    const [selectedService, setSelectedService] = useState("");

    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");

    const [loading, setLoading] = useState(true);
    const [servicesLoading, setServicesLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [fetchError, setFetchError] = useState("");
    const [serviceError, setServiceError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [serviceRetry, setServiceRetry] = useState(0);

    // Fetch vehicles and garages
    const fetchData = async () => {
        try {
            setLoading(true);
            setFetchError("");

            const [vehicleResponse, garageResponse] =
                await Promise.all([
                    api.get("/vehicle/getVehicles", getConfig()),
                    api.get("/garage/getAllGarages", getConfig())
                ]);

            setVehicles(vehicleResponse.data.vehicles || []);
            setGarages(garageResponse.data.garages || []);

        } catch (err) {

            console.error("Error fetching booking data:", err);

            setFetchError(
                err.response?.data?.message ||
                "Unable to load vehicles and garages."
            );

        } finally {
            setLoading(false);
        }
    };

    // Initial data
    useEffect(() => {

        fetchData();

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

    // Fetch services whenever garage changes
    useEffect(() => {

        if (!selectedGarage) {
            setServices([]);
            setServicesLoading(false);
            return;
        }

        const controller = new AbortController();

        const fetchServices = async () => {

            try {
                setServicesLoading(true);
                setServiceError("");
                setServices([]);

                const response = await api.get(
                    `/service/getServicesByGarage/${selectedGarage}`,
                    {
                        ...getConfig(),
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setServices(response.data.services || []);
                }

            } catch (err) {

                if (controller.signal.aborted) return;

                console.error("Error fetching services:", err);

                setServiceError(
                    err.response?.data?.message ||
                    "Unable to load services for this garage."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setServicesLoading(false);
                }
            }
        };

        fetchServices();

        return () => controller.abort();

    }, [selectedGarage, serviceRetry]);

    // Handle garage selection
    const handleGarageChange = (e) => {

        const garageId = e.target.value;

        setSelectedGarage(garageId);
        setSelectedService("");
        setServices([]);
        setServiceError("");
        setServicesLoading(Boolean(garageId));
        setError("");
        setSuccess("");
    };

    // Selected booking information
    const vehicle = vehicles.find(
        item => item._id === selectedVehicle
    );

    const garage = garages.find(
        item => item._id === selectedGarage
    );

    const service = services.find(
        item => item._id === selectedService
    );

    const today = new Date();

    const minDate =
        `${today.getFullYear()}-` +
        `${String(today.getMonth() + 1).padStart(2, "0")}-` +
        `${String(today.getDate()).padStart(2, "0")}`;

    const selectedDateTime =
        appointmentDate && appointmentTime
            ? new Date(`${appointmentDate}T${appointmentTime}`)
            : null;

    const validAppointment =
        selectedDateTime &&
        !Number.isNaN(selectedDateTime.getTime()) &&
        selectedDateTime > new Date();

    const canBook = Boolean(
        vehicle &&
        garage &&
        service &&
        validAppointment &&
        !submitting &&
        !loading &&
        !servicesLoading &&
        !fetchError &&
        !serviceError
    );

    // Booking progress
    const steps = [
        {
            title: "Vehicle",
            icon: CarFront,
            completed: Boolean(vehicle)
        },
        {
            title: "Garage",
            icon: Warehouse,
            completed: Boolean(garage)
        },
        {
            title: "Service",
            icon: Wrench,
            completed: Boolean(service)
        },
        {
            title: "Schedule",
            icon: CalendarDays,
            completed: Boolean(validAppointment)
        }
    ];

    const completedSteps = steps.filter(
        step => step.completed
    ).length;

    // Create booking
    const handleBooking = async (e) => {

        e.preventDefault();

        if (submitting) return;

        setError("");
        setSuccess("");

        if (!vehicle || !garage || !service) {
            setError("Please select a vehicle, garage and service.");
            return;
        }

        if (!validAppointment) {
            setError("Please select a valid future date and time.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await api.post(
                "/booking/createBooking",
                {
                    vehicle: selectedVehicle,
                    garage: selectedGarage,
                    service: selectedService,
                    appointmentDate: selectedDateTime.toISOString()
                },
                getConfig()
            );

            setSuccess(
                response.data.message ||
                "Your service has been booked successfully!"
            );

            // Reset booking form
            setSelectedVehicle("");
            setSelectedGarage("");
            setSelectedService("");
            setServices([]);
            setAppointmentDate("");
            setAppointmentTime("");

        } catch (err) {

            console.error("Booking error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to create booking."
            );

        } finally {
            setSubmitting(false);
        }
    };

    const inputClass =
        "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 sm:px-4 py-3 text-sm text-gray-800 outline-none focus:border-primary focus:ring-2 focus:ring-purple-100 transition-colors disabled:bg-gray-50 disabled:opacity-60";

    const labelClass =
        "mb-2 block text-sm font-semibold text-gray-700";

    return (

        <DashboardLayout role="customer" user={user}>

            <div className="space-y-6 sm:space-y-8">

                {/* Page Header */}
                <div>

                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                        Book a Service
                    </h1>

                    <p className="mt-1.5 text-sm text-gray-500">
                        Schedule your next vehicle service in a few simple steps.
                    </p>

                </div>

                {/* Success Message */}
                {success && (

                    <div
                        role="status"
                        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5"
                    >

                        <div className="flex items-start gap-3">

                            <CircleCheck
                                size={24}
                                className="shrink-0 text-emerald-600"
                            />

                            <div className="min-w-0">

                                <h3 className="font-semibold text-emerald-800">
                                    Booking Successful!
                                </h3>

                                <p className="mt-1 break-words text-sm text-emerald-700">
                                    {success}
                                </p>

                                <Link
                                    to="/customer/my-bookings"
                                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
                                >
                                    View My Bookings
                                    <ArrowRight size={16} />
                                </Link>

                            </div>

                        </div>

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
                            Preparing your booking...
                        </p>

                    </div>

                ) : fetchError ? (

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
                            onClick={fetchData}
                            className="mt-4 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
                        >
                            Try Again
                        </button>

                    </div>

                ) : (

                    <>

                        {/* Booking Progress */}
                        <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                            <div className="mb-5 flex items-center justify-between gap-2">

                                <h2 className="text-sm font-semibold text-gray-800">
                                    Booking Progress
                                </h2>

                                <span className="text-xs font-semibold text-primary">
                                    {completedSteps} of 4 completed
                                </span>

                            </div>

                            <div
                                role="progressbar"
                                aria-label="Booking progress"
                                aria-valuenow={completedSteps}
                                aria-valuemin={0}
                                aria-valuemax={4}
                                className="mb-6 h-2 overflow-hidden rounded-full bg-purple-100"
                            >

                                <div
                                    className="h-full rounded-full bg-primary transition-all duration-300"
                                    style={{
                                        width: `${completedSteps * 25}%`
                                    }}
                                />

                            </div>

                            <div className="grid grid-cols-4 gap-1 sm:gap-4">

                                {steps.map(step => {

                                    const Icon = step.icon;

                                    return (

                                        <div
                                            key={step.title}
                                            className="flex min-w-0 flex-col items-center gap-2 text-center"
                                        >

                                            <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full ${
                                                step.completed
                                                    ? "bg-primary text-white"
                                                    : "bg-gray-100 text-gray-400"
                                            }`}>

                                                {step.completed ? (
                                                    <Check size={20} />
                                                ) : (
                                                    <Icon size={20} />
                                                )}

                                            </div>

                                            <span className={`text-[10px] sm:text-sm font-medium ${
                                                step.completed
                                                    ? "text-primary"
                                                    : "text-gray-500"
                                            }`}>
                                                {step.title}
                                            </span>

                                        </div>

                                    );
                                })}

                            </div>

                        </section>

                        {/* Booking Form */}
                        <form onSubmit={handleBooking}>

                            <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 sm:gap-6 items-start">

                                {/* Left: Booking Details */}
                                <section className="min-w-0 xl:col-span-3 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                                    <div className="mb-6">

                                        <h2 className="text-lg font-bold text-gray-900">
                                            Booking Details
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Choose your vehicle and preferred service.
                                        </p>

                                    </div>

                                    <fieldset
                                        disabled={submitting}
                                        className="min-w-0 space-y-6"
                                    >

                                        {/* Vehicle Selection */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="vehicle"
                                                className={labelClass}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <CarFront
                                                        size={18}
                                                        className="text-primary"
                                                    />
                                                    Select Your Vehicle
                                                </span>
                                            </label>

                                            <select
                                                id="vehicle"
                                                value={selectedVehicle}
                                                onChange={(e) => {
                                                    setSelectedVehicle(e.target.value);
                                                    setSuccess("");
                                                    setError("");
                                                }}
                                                className={inputClass}
                                                required
                                            >

                                                <option value="">
                                                    Choose a vehicle
                                                </option>

                                                {vehicles.map(vehicle => (

                                                    <option
                                                        key={vehicle._id}
                                                        value={vehicle._id}
                                                    >
                                                        {vehicle.brand} {vehicle.model}
                                                        {" - "}
                                                        {vehicle.registrationNumber}
                                                    </option>

                                                ))}

                                            </select>

                                            {vehicles.length === 0 && (

                                                <div className="mt-3 rounded-xl bg-amber-50 p-3">

                                                    <p className="text-xs text-amber-700">
                                                        You haven't registered any vehicles yet.
                                                    </p>

                                                    <Link
                                                        to="/customer/my-vehicles"
                                                        className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary"
                                                    >
                                                        <Plus size={16} />
                                                        Add a Vehicle
                                                    </Link>

                                                </div>

                                            )}

                                        </div>

                                        {/* Garage Selection */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="garage"
                                                className={labelClass}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <Warehouse
                                                        size={18}
                                                        className="text-primary"
                                                    />
                                                    Select Garage
                                                </span>
                                            </label>

                                            <select
                                                id="garage"
                                                value={selectedGarage}
                                                onChange={handleGarageChange}
                                                className={inputClass}
                                                required
                                            >

                                                <option value="">
                                                    Choose a garage
                                                </option>

                                                {garages.map(garage => (

                                                    <option
                                                        key={garage._id}
                                                        value={garage._id}
                                                    >
                                                        {garage.name}
                                                    </option>

                                                ))}

                                            </select>

                                            {garages.length === 0 && (

                                                <p className="mt-2 text-sm text-amber-600">
                                                    No garages are currently available.
                                                </p>

                                            )}

                                            {garage && (

                                                <div className="mt-3 rounded-xl border border-purple-100 bg-purple-50/60 p-4">

                                                    <div className="flex items-start gap-2">

                                                        <MapPin
                                                            size={17}
                                                            className="mt-0.5 shrink-0 text-primary"
                                                        />

                                                        <div className="min-w-0">

                                                            <p className="break-words text-sm font-semibold text-gray-800">
                                                                {garage.name}
                                                            </p>

                                                            <p className="mt-1 break-words text-xs leading-relaxed text-gray-500">
                                                                {garage.address || "Address unavailable"}
                                                            </p>

                                                        </div>

                                                    </div>

                                                </div>

                                            )}

                                        </div>

                                        {/* Service Selection */}
                                        <div className="min-w-0">

                                            <label
                                                htmlFor="service"
                                                className={labelClass}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <Wrench
                                                        size={18}
                                                        className="text-primary"
                                                    />
                                                    Select Service
                                                </span>
                                            </label>

                                            <select
                                                id="service"
                                                value={selectedService}
                                                onChange={(e) => {
                                                    setSelectedService(e.target.value);
                                                    setError("");
                                                }}
                                                disabled={
                                                    !selectedGarage ||
                                                    servicesLoading ||
                                                    Boolean(serviceError)
                                                }
                                                className={inputClass}
                                                required
                                            >

                                                <option value="">
                                                    {servicesLoading
                                                        ? "Loading services..."
                                                        : "Choose a service"}
                                                </option>

                                                {services.map(service => (

                                                    <option
                                                        key={service._id}
                                                        value={service._id}
                                                    >
                                                        {service.name} - ₹
                                                        {Number(service.price).toLocaleString("en-IN")}
                                                    </option>

                                                ))}

                                            </select>

                                            {!selectedGarage && (

                                                <p className="mt-2 text-xs text-gray-400">
                                                    Select a garage to view available services.
                                                </p>

                                            )}

                                            {servicesLoading && (

                                                <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">

                                                    <LoaderCircle
                                                        size={16}
                                                        className="animate-spin text-primary"
                                                    />

                                                    Loading available services...

                                                </div>

                                            )}

                                            {serviceError && (

                                                <div
                                                    role="alert"
                                                    className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600"
                                                >

                                                    <p className="break-words">
                                                        {serviceError}
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={() => setServiceRetry(prev => prev + 1)}
                                                        className="mt-2 font-semibold underline"
                                                    >
                                                        Retry
                                                    </button>

                                                </div>

                                            )}

                                            {selectedGarage &&
                                                !servicesLoading &&
                                                !serviceError &&
                                                services.length === 0 && (

                                                    <p className="mt-2 text-sm text-amber-600">
                                                        No services available for this garage.
                                                    </p>

                                                )}

                                        </div>

                                        {/* Appointment Section */}
                                        <div className="border-t border-gray-100 pt-6">

                                            <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-800">

                                                <CalendarDays
                                                    size={20}
                                                    className="text-primary"
                                                />

                                                Schedule Appointment

                                            </h3>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                                <div className="min-w-0">

                                                    <label
                                                        htmlFor="appointmentDate"
                                                        className={labelClass}
                                                    >
                                                        Appointment Date
                                                    </label>

                                                    <input
                                                        id="appointmentDate"
                                                        type="date"
                                                        min={minDate}
                                                        value={appointmentDate}
                                                        onChange={(e) => {
                                                            setAppointmentDate(e.target.value);
                                                            setError("");
                                                        }}
                                                        className={inputClass}
                                                        required
                                                    />

                                                </div>

                                                <div className="min-w-0">

                                                    <label
                                                        htmlFor="appointmentTime"
                                                        className={labelClass}
                                                    >
                                                        Appointment Time
                                                    </label>

                                                    <input
                                                        id="appointmentTime"
                                                        type="time"
                                                        value={appointmentTime}
                                                        onChange={(e) => {
                                                            setAppointmentTime(e.target.value);
                                                            setError("");
                                                        }}
                                                        className={inputClass}
                                                        required
                                                    />

                                                </div>

                                            </div>

                                            {appointmentDate &&
                                                appointmentTime &&
                                                !validAppointment && (

                                                    <p className="mt-3 text-sm text-red-600">
                                                        Please select a future date and time.
                                                    </p>

                                                )}

                                            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-gray-500">

                                                <Clock3
                                                    size={15}
                                                    className="mt-0.5 shrink-0"
                                                />

                                                Your appointment will be requested for the selected date and time, subject to garage confirmation.

                                            </p>

                                        </div>

                                    </fieldset>

                                </section>

                                {/* Right: Booking Summary */}
                                <section className="min-w-0 xl:col-span-2 xl:sticky xl:top-28 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">

                                    <div className="mb-6 flex items-center gap-3">

                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-primary">

                                            <ClipboardList size={24} />

                                        </div>

                                        <div className="min-w-0">

                                            <h2 className="text-lg font-bold text-gray-900">
                                                Booking Summary
                                            </h2>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Review your appointment details.
                                            </p>

                                        </div>

                                    </div>

                                    <div className="space-y-5">

                                        {/* Vehicle Summary */}
                                        <div>

                                            <p className="text-xs font-medium text-gray-500">
                                                Vehicle
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-gray-800">

                                                {vehicle
                                                    ? `${vehicle.brand} ${vehicle.model}`
                                                    : "Not selected"}

                                            </p>

                                            {vehicle && (

                                                <p className="mt-1 break-all text-xs text-gray-400">
                                                    {vehicle.registrationNumber}
                                                </p>

                                            )}

                                        </div>

                                        {/* Garage Summary */}
                                        <div>

                                            <p className="text-xs font-medium text-gray-500">
                                                Garage
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                                {garage?.name || "Not selected"}
                                            </p>

                                        </div>

                                        {/* Service Summary */}
                                        <div>

                                            <p className="text-xs font-medium text-gray-500">
                                                Service
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                                                {service?.name || "Not selected"}
                                            </p>

                                        </div>

                                        {/* Date and Time Summary */}
                                        <div>

                                            <p className="text-xs font-medium text-gray-500">
                                                Appointment
                                            </p>

                                            <p className="mt-1 break-words text-sm font-semibold text-gray-800">

                                                {validAppointment
                                                    ? selectedDateTime.toLocaleString("en-IN", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                        hour: "numeric",
                                                        minute: "2-digit",
                                                        hour12: true
                                                    })
                                                    : "Not scheduled"}

                                            </p>

                                        </div>

                                    </div>

                                    {/* Price */}
                                    <div className="my-6 rounded-xl border border-purple-100 bg-purple-50 p-4">

                                        <p className="text-xs font-medium text-gray-500">
                                            Estimated Service Price
                                        </p>

                                        <p className="mt-2 break-words text-3xl font-bold text-primary">

                                            {service
                                                ? `₹${Number(service.price).toLocaleString("en-IN")}`
                                                : "₹0"}

                                        </p>

                                        <p className="mt-2 text-xs text-gray-500">
                                            Based on your selected service.
                                        </p>

                                    </div>

                                    {/* Booking Error */}
                                    {error && (

                                        <div
                                            role="alert"
                                            className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                                        >

                                            <AlertCircle
                                                size={18}
                                                className="shrink-0"
                                            />

                                            <p className="min-w-0 break-words">
                                                {error}
                                            </p>

                                        </div>

                                    )}

                                    {/* Confirm Booking */}
                                    <button
                                        type="submit"
                                        disabled={!canBook}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                                    >

                                        {submitting ? (

                                            <>
                                                <LoaderCircle
                                                    size={19}
                                                    className="animate-spin"
                                                />
                                                Booking...
                                            </>

                                        ) : (

                                            <>
                                                Confirm Booking
                                                <ArrowRight size={18} />
                                            </>

                                        )}

                                    </button>

                                    {!canBook && !submitting && (

                                        <p className="mt-3 text-center text-xs leading-relaxed text-gray-400">
                                            Complete all booking details to continue.
                                        </p>

                                    )}

                                    <div className="mt-4 flex items-start gap-2 rounded-lg bg-gray-50 p-3">

                                        <CircleCheck
                                            size={16}
                                            className="mt-0.5 shrink-0 text-emerald-600"
                                        />

                                        <p className="text-xs leading-relaxed text-gray-500">
                                            Track your booking status anytime from My Bookings.
                                        </p>

                                    </div>

                                </section>

                            </div>

                        </form>

                    </>

                )}

            </div>

        </DashboardLayout>
    );
};

export default BookService;
