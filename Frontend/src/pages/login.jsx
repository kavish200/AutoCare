
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
    Wrench,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    AlertCircle,
    ShieldCheck,
    CarFront,
    CalendarCheck,
    Warehouse,
    CircleCheck
} from "lucide-react";

import api from "../services/api";

const roleRoutes = {
    customer: "/customer/dashboard",
    garageManager: "/garage/dashboard",
    admin: "/admin/dashboard"
};

const Login = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError("");

        const email = formData.email.trim().toLowerCase();

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email,
                password: formData.password
            });

            const { accessToken, user } = response.data;

            const destination = roleRoutes[user?.role];

            if (
                typeof accessToken !== "string" ||
                !accessToken ||
                !destination
            ) {
                setError("Invalid login response. Please try again.");
                return;
            }

            localStorage.setItem("accessToken", accessToken);

            navigate(destination, {
                replace: true
            });

        } catch (err) {

            if (err.response?.data?.code === "EMAIL_NOT_VERIFIED") {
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
                "Login failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };


    const features = [
        {
            icon: CarFront,
            title: "Manage Your Vehicles",
            description: "Keep your vehicles organized in one place."
        },
        {
            icon: CalendarCheck,
            title: "Effortless Service Booking",
            description: "Book and track your service appointments."
        },
        {
            icon: Warehouse,
            title: "Smart Garage Management",
            description: "Manage services and customer bookings easily."
        }
    ];

    const inputClass =
        "w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-4 text-base text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-purple-100 disabled:opacity-60";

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

                        <h1 className="text-2xl font-bold tracking-tight">
                            AutoCare
                        </h1>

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

                        Your vehicle care, simplified.

                    </div>

                    <h2 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">

                        Better care for
                        <span className="block text-purple-300">
                            every journey.
                        </span>

                    </h2>

                    <p className="mt-5 max-w-md text-base leading-relaxed text-purple-200">

                        Your vehicles, trusted garages and service
                        appointments. Everything you need, all in one place.

                    </p>

                    {/* Platform Features */}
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

            {/* Login Section */}
            <main className="flex min-h-dvh min-w-0 flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12">

                <div className="w-full max-w-md">

                    {/* Mobile Branding */}
                    <div className="mb-10 flex items-center justify-center gap-3 lg:hidden">

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-purple-200">

                            <Wrench size={25} />

                        </div>

                        <div>

                            <p className="text-2xl font-bold tracking-tight text-gray-900">
                                AutoCare
                            </p>

                            <p className="text-xs text-gray-500">
                                Vehicle Service Management
                            </p>

                        </div>

                    </div>

                    {/* Welcome Heading */}
                    <div className="mb-8">

                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-primary">

                            <LockKeyhole size={26} />

                        </div>

                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">

                            Welcome back!

                        </h1>

                        <p className="mt-3 text-sm leading-relaxed text-gray-500">

                            Sign in to your AutoCare account and
                            manage your vehicle services.

                        </p>

                    </div>

                    {/* Login Error */}
                    {error && (

                        <div
                            role="alert"
                            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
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

                    {/* Login Form */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* Email */}
                        <div>

                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold text-gray-700"
                            >

                                Email address

                            </label>

                            <div className="relative">

                                <Mail
                                    size={19}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    disabled={loading}
                                    required
                                    className={inputClass}
                                />

                            </div>

                        </div>

                        {/* Password */}
                        <div>

                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold text-gray-700"
                            >

                                Password

                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    size={19}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    disabled={loading}
                                    required
                                    className={`${inputClass} pr-14`}
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    aria-pressed={showPassword}
                                    onClick={() =>
                                        setShowPassword(previous => !previous)
                                    }
                                    className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                                >

                                    {showPassword
                                        ? <EyeOff size={20} />
                                        : <Eye size={20} />}

                                </button>

                            </div>

                        </div>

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

                                    Signing in...

                                </>

                            ) : (

                                <>

                                    Sign In

                                    <ArrowRight size={19} />

                                </>

                            )}

                        </button>

                    </form>

                    {/* Signup Link */}
                    <p className="mt-7 text-center text-sm leading-relaxed text-gray-500">

                        New to AutoCare?{" "}

                        <Link
                            to="/signup"
                            className="font-semibold text-primary hover:underline"
                        >

                            Create an account

                        </Link>

                    </p>

                    {/* Authentication Footer */}
                    <div className="mt-8 flex items-center justify-center gap-2 border-t border-gray-100 pt-6">

                        <ShieldCheck
                            size={17}
                            className="shrink-0 text-gray-400"
                        />

                        <p className="text-xs text-gray-400">

                            AutoCare Account Authentication

                        </p>

                    </div>

                </div>

                {/* Mobile Footer */}
                <p className="mt-10 text-center text-xs text-gray-400 lg:hidden">

                    © {new Date().getFullYear()} AutoCare

                </p>

            </main>

        </div>

    );
};

export default Login;
