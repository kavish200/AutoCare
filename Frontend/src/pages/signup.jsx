
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Wrench,
    UserRound,
    Mail,
    Phone,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    AlertCircle,
    CarFront,
    Warehouse,
    CalendarCheck,
    CircleCheck,
    Circle,
    ShieldCheck
} from "lucide-react";

import api from "../services/api";

const roles = [
    {
        value: "customer",
        title: "Customer",
        description: "Book vehicle services",
        icon: CarFront
    },
    {
        value: "garageManager",
        title: "Garage Manager",
        description: "Manage your garage",
        icon: Warehouse
    }
];

const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-4 text-base text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-purple-100 disabled:opacity-60";

// Reusable input component
const FormField = ({
    label,
    icon: Icon,
    showPassword,
    onTogglePassword,
    ...props
}) => {

    return (
        <div className="min-w-0">

            <label
                htmlFor={props.name}
                className="mb-2 block text-sm font-semibold text-gray-700"
            >
                {label}
            </label>

            <div className="relative">

                <Icon
                    size={19}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    {...props}
                    id={props.name}
                    className={`${inputClass} ${
                        onTogglePassword ? "pr-14" : ""
                    }`}
                />

                {onTogglePassword && (
                    <button
                        type="button"
                        aria-label={
                            showPassword
                                ? `Hide ${label.toLowerCase()}`
                                : `Show ${label.toLowerCase()}`
                        }
                        aria-pressed={showPassword}
                        onClick={onTogglePassword}
                        disabled={props.disabled}
                        className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:text-primary"
                    >
                        {showPassword
                            ? <EyeOff size={20} />
                            : <Eye size={20} />}
                    </button>
                )}

            </div>

        </div>
    );
};

const Signup = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        role: "customer"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: name === "phone"
                ? value.replace(/\D/g, "").slice(0, 10)
                : value
        }));

        setError("");
    };

    // Handle role selection
    const handleRoleChange = role => {

        setFormData(previous => ({
            ...previous,
            role
        }));

        setError("");
    };

    const passwordBytes =
        new TextEncoder().encode(formData.password).length;

    const passwordsMatch =
        formData.confirmPassword.length > 0 &&
        formData.password === formData.confirmPassword;

    // Handle registration
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        setError("");

        const username = formData.username.trim();
        const email = formData.email.trim().toLowerCase();

        if (username.length < 3 || username.length > 50) {

            setError("Name must contain 3 to 50 characters.");
            return;
        }

        if (!/^[1-9]\d{9}$/.test(formData.phone)) {

            setError("Please enter a valid 10-digit phone number.");
            return;
        }

        if (formData.password.length < 8) {

            setError("Password must contain at least 8 characters.");
            return;
        }

        if (passwordBytes > 72) {

            setError("Password must not exceed 72 bytes.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {

            setError("Passwords do not match.");
            return;
        }

        if (!["customer", "garageManager"].includes(formData.role)) {

            setError("Please select a valid account role.");
            return;
        }

        try {

            setLoading(true);

            await api.post("/auth/register", {
                username,
                email,
                password: formData.password,
                phone: Number(formData.phone),
                role: formData.role
            });

            navigate("/verify-email", {
                state: {
                    email
                },
                replace: true
            });

        } catch (err) {

    const errorCode = err.response?.data?.code;

    if (
        errorCode === "EMAIL_NOT_VERIFIED" ||
        errorCode === "OTP_DELIVERY_FAILED"
    ) {
        try {
            await api.post("/auth/resendOTP", {
                email,
                password: formData.password
            });

            navigate("/verify-email", {
                state: { email },
                replace: true
            });

        } catch (resendError) {
            setError(
                resendError.response?.data?.message ||
                "Unable to send OTP. Please try again later."
            );
        }

        return;
    }

    setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
    );

} finally {

    setLoading(false);
}
    };

    const features = [
        {
            icon: CarFront,
            title: "Manage Your Vehicles",
            description: "Organize your vehicles in one place."
        },
        {
            icon: CalendarCheck,
            title: "Book Services Easily",
            description: "Schedule and track service appointments."
        },
        {
            icon: Warehouse,
            title: "Manage Your Garage",
            description: "Handle services and customer bookings."
        }
    ];

    return (

        <div className="min-h-dvh bg-white lg:grid lg:grid-cols-2">

            {/* Desktop Branding Panel */}
            <aside className="relative hidden min-w-0 flex-col justify-between overflow-hidden bg-linear-to-br from-purple-950 via-purple-900 to-purple-700 p-10 xl:p-14 text-white lg:flex">

                {/* Decorative Background */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-40 -left-32 h-112 w-md rounded-full bg-purple-500/20"
                />

                {/* Brand */}
                <div className="relative flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                        <Wrench size={26} />
                    </div>

                    <div>

                        <p className="text-2xl font-bold tracking-tight">
                            AutoCare
                        </p>

                        <p className="text-xs text-purple-200">
                            Vehicle Service Management
                        </p>

                    </div>

                </div>

                {/* Branding Content */}
                <div className="relative mx-auto w-full max-w-lg py-12">

                    <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10">

                        <CarFront
                            size={52}
                            strokeWidth={1.5}
                        />

                    </div>

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-purple-100">

                        <CircleCheck size={15} />

                        Your journey starts here.

                    </div>

                    <h2 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">

                        Smarter vehicle care.

                        <span className="block text-purple-300">
                            Simpler journeys.
                        </span>

                    </h2>

                    <p className="mt-5 max-w-md text-base leading-relaxed text-purple-200">

                        Whether you own a vehicle or manage a garage,
                        AutoCare brings everything together in one platform.

                    </p>

                    {/* Features */}
                    <div className="mt-10 space-y-5">

                        {features.map(feature => {

                            const Icon = feature.icon;

                            return (

                                <div
                                    key={feature.title}
                                    className="flex items-start gap-4"
                                >

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">

                                        <Icon size={21} />

                                    </div>

                                    <div className="min-w-0">

                                        <h3 className="text-sm font-semibold">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-1 text-xs leading-relaxed text-purple-200">
                                            {feature.description}
                                        </p>

                                    </div>

                                </div>

                            );
                        })}

                    </div>

                </div>

                <p className="relative text-xs text-purple-200">

                    © {new Date().getFullYear()} AutoCare.
                    All rights reserved.

                </p>

            </aside>

            {/* Signup Section */}
            <main className="flex min-h-dvh min-w-0 flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12">

                <div className="w-full max-w-lg">

                    {/* Mobile Branding */}
                    <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-purple-200">

                            <Wrench size={25} />

                        </div>

                        <div className="min-w-0">

                            <p className="text-2xl font-bold tracking-tight text-gray-900">
                                AutoCare
                            </p>

                            <p className="text-xs text-gray-500">
                                Vehicle Service Management
                            </p>

                        </div>

                    </div>

                    {/* Header */}
                    <div className="mb-7">

                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-primary">

                            <UserRound size={26} />

                        </div>

                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">

                            Create your account

                        </h1>

                        <p className="mt-3 text-sm leading-relaxed text-gray-500">

                            Get started with AutoCare and simplify
                            your vehicle service experience.

                        </p>

                    </div>

                    {/* Error Message */}
                    {error && (

                        <div
                            role="alert"
                            className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                        >

                            <AlertCircle
                                size={20}
                                className="shrink-0"
                            />

                            <p className="min-w-0 break-words">
                                {error}
                            </p>

                        </div>

                    )}

                    {/* Registration Form */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        <fieldset
                            disabled={loading}
                            className="min-w-0 space-y-5"
                        >

                            {/* Account Role */}
                            <fieldset className="min-w-0">

                                <legend className="mb-3 text-sm font-semibold text-gray-700">
                                    I want to join as
                                </legend>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                                    {roles.map(role => {

                                        const Icon = role.icon;

                                        const isSelected =
                                            formData.role === role.value;

                                        return (

                                            <label
                                                key={role.value}
                                                className={`relative min-w-0 cursor-pointer rounded-xl border p-4 transition-all focus-within:ring-2 focus-within:ring-purple-300 ${
                                                    isSelected
                                                        ? "border-primary bg-purple-50 ring-1 ring-purple-200"
                                                        : "border-gray-200 bg-white hover:border-purple-300"
                                                }`}
                                            >

                                                <input
                                                    type="radio"
                                                    name="role"
                                                    value={role.value}
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        handleRoleChange(role.value)
                                                    }
                                                    className="sr-only"
                                                    required
                                                />

                                                <div className="flex items-center justify-between gap-2">

                                                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                                        isSelected
                                                            ? "bg-purple-100 text-primary"
                                                            : "bg-gray-100 text-gray-500"
                                                    }`}>

                                                        <Icon size={23} />

                                                    </div>

                                                    {isSelected ? (

                                                        <CircleCheck
                                                            size={20}
                                                            className="shrink-0 text-primary"
                                                        />

                                                    ) : (

                                                        <Circle
                                                            size={20}
                                                            className="shrink-0 text-gray-300"
                                                        />

                                                    )}

                                                </div>

                                                <p className="mt-3 text-sm font-bold text-gray-900">
                                                    {role.title}
                                                </p>

                                                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                                    {role.description}
                                                </p>

                                            </label>

                                        );
                                    })}

                                </div>

                            </fieldset>

                            {/* Full Name */}
                            <FormField
                                label="Full name"
                                icon={UserRound}
                                type="text"
                                name="username"
                                placeholder="Enter your full name"
                                value={formData.username}
                                onChange={handleChange}
                                autoComplete="name"
                                minLength={3}
                                maxLength={50}
                                required
                            />

                            {/* Email */}
                            <FormField
                                label="Email address"
                                icon={Mail}
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                autoCapitalize="none"
                                spellCheck={false}
                                required
                            />

                            {/* Phone Number */}
                            <FormField
                                label="Phone number"
                                icon={Phone}
                                type="tel"
                                name="phone"
                                placeholder="10-digit mobile number"
                                value={formData.phone}
                                onChange={handleChange}
                                autoComplete="tel-national"
                                inputMode="numeric"
                                maxLength={10}
                                pattern="[1-9][0-9]{9}"
                                required
                            />

                            {/* Password */}
                            <div>

                                <FormField
                                    label="Password"
                                    icon={LockKeyhole}
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    minLength={8}
                                    showPassword={showPassword}
                                    onTogglePassword={() =>
                                        setShowPassword(previous => !previous)
                                    }
                                    required
                                />

                                <div className="mt-2 flex items-center gap-2">

                                    <CircleCheck
                                        size={15}
                                        className={
                                            formData.password.length >= 8
                                                ? "text-emerald-500"
                                                : "text-gray-300"
                                        }
                                    />

                                    <p className={`text-xs ${
                                        formData.password.length >= 8
                                            ? "text-emerald-600"
                                            : "text-gray-500"
                                    }`}>

                                        At least 8 characters

                                    </p>

                                </div>

                            </div>

                            {/* Confirm Password */}
                            <div>

                                <FormField
                                    label="Confirm password"
                                    icon={LockKeyhole}
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    placeholder="Re-enter your password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    showPassword={showConfirmPassword}
                                    onTogglePassword={() =>
                                        setShowConfirmPassword(
                                            previous => !previous
                                        )
                                    }
                                    required
                                />

                                {formData.confirmPassword && (

                                    <div className={`mt-2 flex items-center gap-2 text-xs ${
                                        passwordsMatch
                                            ? "text-emerald-600"
                                            : "text-red-500"
                                    }`}>

                                        {passwordsMatch
                                            ? <CircleCheck size={15} />
                                            : <AlertCircle size={15} />}

                                        {passwordsMatch
                                            ? "Passwords match"
                                            : "Passwords do not match"}

                                    </div>

                                )}

                            </div>

                        </fieldset>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            aria-busy={loading}
                            className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-200 transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                        >

                            {loading ? (

                                <>

                                    <LoaderCircle
                                        size={20}
                                        className="animate-spin"
                                    />

                                    Creating account...

                                </>

                            ) : (

                                <>

                                    Create Account

                                    <ArrowRight size={19} />

                                </>

                            )}

                        </button>

                    </form>

                    {/* Login Link */}
                    <p className="mt-7 text-center text-sm leading-relaxed text-gray-500">

                        Already have an account?{" "}

                        <Link
                            to="/login"
                            className="font-semibold text-primary hover:underline"
                        >

                            Sign In

                        </Link>

                    </p>

                    {/* Verification Information */}
                    <div className="mt-7 flex items-center justify-center gap-2 border-t border-gray-100 pt-5">

                        <ShieldCheck
                            size={17}
                            className="shrink-0 text-gray-400"
                        />

                        <p className="text-xs text-gray-500">

                            Email verification is required after registration.

                        </p>

                    </div>

                </div>

                {/* Mobile Footer */}
                <p className="mt-8 text-center text-xs text-gray-400 lg:hidden">

                    © {new Date().getFullYear()} AutoCare

                </p>

            </main>

        </div>

    );
};

export default Signup;
