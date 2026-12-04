import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Wrench,
    Menu,
    X,
    ArrowRight,
    CarFront,
    CalendarCheck,
    ShieldCheck,
    ClipboardList,
    Warehouse,
    LayoutDashboard,
    UserRoundPlus,
    CalendarDays,
    CircleCheck,
    Check
} from "lucide-react";

const navigation = [
    { label: "Home", href: "#home" },
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "For Garages", href: "#for-garages" }
];

const features = [
    {
        icon: CarFront,
        title: "Vehicle Management",
        description: "Add and manage all your vehicles from a single dashboard."
    },
    {
        icon: CalendarCheck,
        title: "Easy Service Booking",
        description: "Choose a garage, select a service and schedule your appointment."
    },
    {
        icon: ShieldCheck,
        title: "Approved Garages",
        description: "Discover garages approved by the AutoCare administration."
    },
    {
        icon: ClipboardList,
        title: "Booking Tracking",
        description: "Stay informed about the status of your service appointments."
    },
    {
        icon: Warehouse,
        title: "Garage Management",
        description: "Manage garage information, services and customer bookings."
    },
    {
        icon: LayoutDashboard,
        title: "Smart Dashboards",
        description: "Access an organized dashboard designed for your account."
    }
];

const steps = [
    {
        icon: UserRoundPlus,
        title: "Create an Account",
        description: "Register and verify your email address."
    },
    {
        icon: CarFront,
        title: "Add Your Vehicle",
        description: "Enter your vehicle details."
    },
    {
        icon: CalendarDays,
        title: "Book a Service",
        description: "Choose a garage, service and appointment time."
    },
    {
        icon: CircleCheck,
        title: "Track Your Service",
        description: "Follow your booking until completion."
    }
];

const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark";

const secondaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-6 py-3.5 text-sm font-semibold text-primary transition-colors hover:bg-purple-50";

const Home = () => {

    const [menuOpen, setMenuOpen] = useState(false);
    const reduceMotion = useReducedMotion();

    return (

        <div
            id="home"
            className="min-h-dvh bg-white text-gray-900"
        >

            {/* Navigation Bar */}
            <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-md">

                <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

                    <a
                        href="#home"
                        className="flex shrink-0 items-center gap-2.5"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                            <Wrench size={23} />
                        </div>

                        <span className="text-xl font-bold tracking-tight">
                            Auto<span className="text-primary">Care</span>
                        </span>
                    </a>

                    {/* Desktop Navigation */}
                    <div className="hidden items-center gap-6 lg:flex">

                        {navigation.map(item => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="text-sm font-medium text-gray-600 transition-colors hover:text-primary"
                            >
                                {item.label}
                            </a>
                        ))}

                    </div>

                    <div className="hidden items-center gap-3 lg:flex">

                        <Link
                            to="/login"
                            className="px-4 py-3 text-sm font-semibold text-gray-700 hover:text-primary"
                        >
                            Sign In
                        </Link>

                        <Link
                            to="/signup"
                            className={primaryButton}
                        >
                            Get Started
                            <ArrowRight size={17} />
                        </Link>

                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        type="button"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-menu"
                        onClick={() => setMenuOpen(previous => !previous)}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 text-gray-700 hover:bg-purple-50 lg:hidden"
                    >
                        {menuOpen
                            ? <X size={24} />
                            : <Menu size={24} />}
                    </button>

                </nav>

                {/* Mobile Navigation */}
                {menuOpen && (

                    <div
                        id="mobile-menu"
                        className="max-h-[75dvh] overflow-y-auto border-t border-gray-100 bg-white px-4 py-5 lg:hidden"
                    >

                        <div className="flex flex-col gap-2">

                            {navigation.map(item => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-xl px-4 py-3 text-sm font-medium text-gray-600 hover:bg-purple-50 hover:text-primary"
                                >
                                    {item.label}
                                </a>
                            ))}

                            <div className="mt-3 grid gap-3 border-t border-gray-100 pt-4">

                                <Link
                                    to="/login"
                                    onClick={() => setMenuOpen(false)}
                                    className={secondaryButton}
                                >
                                    Sign In
                                </Link>

                                <Link
                                    to="/signup"
                                    onClick={() => setMenuOpen(false)}
                                    className={primaryButton}
                                >
                                    Get Started
                                    <ArrowRight size={17} />
                                </Link>

                            </div>

                        </div>

                    </div>

                )}

            </header>

            <main>

                {/* Hero Section */}
                <section className="relative overflow-hidden bg-linear-to-br from-white via-purple-50 to-white">

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-purple-200/30 blur-3xl"
                    />

                    <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

                        {/* Hero Content */}
                        <motion.div
                            initial={reduceMotion ? false : { opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.7 }}
                            className="min-w-0"
                        >

                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-3 py-2 text-xs font-semibold text-primary sm:px-4">

                                <ShieldCheck size={16} />

                                Smart Vehicle Service Management

                            </div>

                            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl xl:text-6xl">

                                Your vehicle deserves

                                <span className="block text-primary">
                                    better care.
                                </span>

                            </h1>

                            <p className="mt-6 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">

                                Book vehicle services, discover approved
                                garages and manage your appointments.
                                Everything you need for smarter vehicle
                                care, all in one place.

                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                                <Link
                                    to="/signup"
                                    className={primaryButton}
                                >
                                    Get Started
                                    <ArrowRight size={19} />
                                </Link>

                                <a
                                    href="#features"
                                    className={secondaryButton}
                                >
                                    Explore Features
                                </a>

                            </div>

                            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3">

                                {[
                                    "Easy Booking",
                                    "Approved Garages",
                                    "Service Tracking"
                                ].map(item => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-2 text-xs font-medium text-gray-600 sm:text-sm"
                                    >
                                        <CircleCheck
                                            size={17}
                                            className="shrink-0 text-primary"
                                        />
                                        {item}
                                    </div>
                                ))}

                            </div>

                        </motion.div>

                        {/* Animated Automotive Hero */}
                        <motion.div
                            initial={reduceMotion ? false : { opacity: 0, y: 25 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.8 }}
                            className="relative min-w-0 py-2 sm:py-12"
                        >
                            <div aria-hidden="true" className="pointer-events-none absolute inset-8 rounded-full bg-purple-400/30 blur-3xl" />
                            <motion.div
                                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                                transition={{ duration: 0.3 }}
                                className="relative overflow-hidden rounded-3xl border border-purple-200 shadow-2xl shadow-purple-300/40"
                            >
                                <img
                                    src="/images/hero-car.webp"
                                    alt="Silver sports car illuminated by purple studio lighting"
                                    width={1440}
                                    height={810}
                                    fetchPriority="high"
                                    className="block h-auto w-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-4 sm:p-6">
                                    <p className="text-sm font-semibold text-white sm:text-lg">Engineered for better journeys.</p>
                                </div>
                            </motion.div>
                            <div className="relative mt-3 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:pointer-events-none sm:absolute sm:inset-0 sm:mt-0 sm:block">
                                <motion.div
                                    animate={reduceMotion ? { y: 0 } : { y: [0, -7, 0] }}
                                    transition={reduceMotion ? { duration: 0 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                    className="relative z-10 flex min-w-0 items-center gap-3 rounded-2xl border border-purple-100 bg-white/95 p-3 shadow-lg sm:absolute sm:top-2 sm:left-4 sm:p-4"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-primary"><ShieldCheck size={22} /></div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-gray-900 sm:text-sm">Approved Garages</p>
                                        <p className="mt-1 text-xs text-gray-500">Admin-approved providers</p>
                                    </div>
                                </motion.div>
                                <motion.div
                                    animate={reduceMotion ? { y: 0 } : { y: [0, 7, 0] }}
                                    transition={reduceMotion ? { duration: 0 } : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                                    className="relative z-10 flex min-w-0 items-center gap-3 rounded-2xl border border-purple-100 bg-white/95 p-3 shadow-lg sm:absolute sm:bottom-1 sm:right-4 sm:p-4"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><CalendarCheck size={22} /></div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-gray-900 sm:text-sm">Booking Confirmed</p>
                                        <p className="mt-1 text-xs text-gray-500">Sample service appointment</p>
                                    </div>
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>

                </section>

                {/* Features Section */}
                <section
                    id="features"
                    className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
                >

                    <div className="mx-auto max-w-7xl">

                        <div className="mx-auto mb-12 max-w-2xl text-center">

                            <p className="text-sm font-bold uppercase tracking-widest text-primary">
                                Platform Features
                            </p>

                            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                                Everything your vehicle needs
                            </h2>

                            <p className="mt-4 text-sm leading-relaxed text-gray-500 sm:text-base">
                                Designed to simplify vehicle maintenance
                                for customers and garage managers.
                            </p>

                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                            {features.map((feature, index) => {

                                const Icon = feature.icon;

                                return (

                                    <motion.article
                                        key={feature.title}
                                        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.15 }}
                                        transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : (index % 3) * 0.08 }}
                                        className="group min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-[box-shadow,border-color] hover:border-purple-200 hover:shadow-xl hover:shadow-purple-100 sm:p-8"
                                    >

                                        <div className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-200 bg-linear-to-br from-purple-50 to-purple-200 text-primary shadow-[0_5px_0_#d8b4fe,0_9px_18px_#9333ea20] motion-safe:transition-transform motion-safe:duration-300 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-6">
                                            <Icon size={29} strokeWidth={1.8} />
                                        </div>

                                        <h3 className="mt-5 text-lg font-bold">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-relaxed text-gray-500">
                                            {feature.description}
                                        </p>

                                        </div>
                                    </motion.article>

                                );
                            })}

                        </div>

                    </div>

                </section>

                {/* How It Works */}
                <section
                    id="how-it-works"
                    className="scroll-mt-24 bg-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
                >

                    <div className="mx-auto max-w-7xl">

                        <div className="mx-auto mb-12 max-w-2xl text-center">

                            <p className="text-sm font-bold uppercase tracking-widest text-primary">
                                Simple Process
                            </p>

                            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                                How AutoCare works
                            </h2>

                            <p className="mt-4 text-sm text-gray-500 sm:text-base">
                                Your next vehicle service is just a few steps away.
                            </p>

                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                            {steps.map((step, index) => {

                                const Icon = step.icon;

                                return (

                                    <article
                                        key={step.title}
                                        className="relative rounded-2xl border border-gray-200 bg-white p-6 text-center"
                                    >

                                        <span className="absolute right-4 top-4 text-sm font-bold text-purple-300">
                                            0{index + 1}
                                        </span>

                                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-primary">
                                            <Icon size={29} />
                                        </div>

                                        <h3 className="mt-5 font-bold">
                                            {step.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-relaxed text-gray-500">
                                            {step.description}
                                        </p>

                                    </article>

                                );
                            })}

                        </div>

                    </div>

                </section>

                {/* Customer and Garage Sections */}
                <section
                    id="for-garages"
                    className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
                >

                    <div className="mx-auto max-w-7xl">

                        <div className="mb-12 text-center">

                            <p className="text-sm font-bold uppercase tracking-widest text-primary">
                                Built For You
                            </p>

                            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                                One platform, two experiences
                            </h2>

                        </div>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                            {/* Customers */}
                            <article className="flex min-w-0 flex-col rounded-3xl border border-purple-100 bg-purple-50 p-6 sm:p-10">

                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                                    <CarFront size={32} />
                                </div>

                                <h3 className="mt-6 text-2xl font-bold">
                                    For Vehicle Owners
                                </h3>

                                <p className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-base">
                                    Spend less time managing appointments
                                    and more time enjoying your journey.
                                </p>

                                <div className="my-7 space-y-4">

                                    {[
                                        "Manage multiple vehicles",
                                        "Discover approved garages",
                                        "Book service appointments",
                                        "Track and manage your bookings"
                                    ].map(item => (
                                        <div
                                            key={item}
                                            className="flex items-start gap-3 text-sm text-gray-700"
                                        >
                                            <Check
                                                size={19}
                                                className="shrink-0 text-primary"
                                            />
                                            {item}
                                        </div>
                                    ))}

                                </div>

                                <div className="mt-auto">

                                    <Link
                                        to="/signup"
                                        className={`${primaryButton} w-full sm:w-auto`}
                                    >
                                        Join as Customer
                                        <ArrowRight size={18} />
                                    </Link>

                                </div>

                            </article>

                            {/* Garage Managers */}
                            <article className="flex min-w-0 flex-col rounded-3xl bg-linear-to-br from-purple-950 to-purple-700 p-6 text-white sm:p-10">

                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                                    <Warehouse size={32} />
                                </div>

                                <h3 className="mt-6 text-2xl font-bold">
                                    For Garage Managers
                                </h3>

                                <p className="mt-4 text-sm leading-relaxed text-purple-200 sm:text-base">
                                    Bring your garage operations together
                                    with an organized management dashboard.
                                </p>

                                <div className="my-7 space-y-4">

                                    {[
                                        "Register and manage your garage",
                                        "Create and update service listings",
                                        "Accept and manage appointments",
                                        "Track completed service bookings"
                                    ].map(item => (
                                        <div
                                            key={item}
                                            className="flex items-start gap-3 text-sm text-purple-100"
                                        >
                                            <Check
                                                size={19}
                                                className="shrink-0 text-purple-300"
                                            />
                                            {item}
                                        </div>
                                    ))}

                                </div>

                                <div className="mt-auto">

                                    <Link
                                        to="/signup"
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-primary hover:bg-purple-100 sm:w-auto"
                                    >
                                        Join as Garage Manager
                                        <ArrowRight size={18} />
                                    </Link>

                                </div>

                            </article>

                        </div>

                    </div>

                </section>

                {/* Call To Action */}
                <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">

                    <div className="mx-auto max-w-7xl rounded-3xl bg-linear-to-br from-purple-800 to-primary px-5 py-12 text-center text-white sm:px-10 sm:py-16">

                        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Ready for smarter vehicle care?
                        </h2>

                        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-purple-100 sm:text-base">
                            Join AutoCare and discover a simpler way
                            to manage vehicles and service appointments.
                        </p>

                        <Link
                            to="/signup"
                            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-primary transition-colors hover:bg-purple-100 sm:w-auto"
                        >
                            Create Your Account
                            <ArrowRight size={19} />
                        </Link>

                    </div>

                </section>

            </main>

            {/* Footer */}
            <footer className="border-t border-gray-200 bg-background">

                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">

                        <div className="lg:col-span-2">

                            <a
                                href="#home"
                                className="inline-flex items-center gap-3"
                            >
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                                    <Wrench size={24} />
                                </div>

                                <span className="text-xl font-bold">
                                    Auto<span className="text-primary">Care</span>
                                </span>
                            </a>

                            <p className="mt-4 max-w-sm text-sm leading-relaxed text-gray-500">
                                A vehicle service and garage management
                                platform built to simplify everyday
                                vehicle maintenance.
                            </p>

                        </div>

                        <div>

                            <h3 className="mb-4 text-sm font-bold">
                                Platform
                            </h3>

                            <div className="flex flex-col items-start gap-3">

                                {navigation.map(item => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        className="text-sm text-gray-500 hover:text-primary"
                                    >
                                        {item.label}
                                    </a>
                                ))}

                            </div>

                        </div>

                        <div>

                            <h3 className="mb-4 text-sm font-bold">
                                Account
                            </h3>

                            <div className="flex flex-col items-start gap-3">

                                <Link
                                    to="/login"
                                    className="text-sm text-gray-500 hover:text-primary"
                                >
                                    Sign In
                                </Link>

                                <Link
                                    to="/signup"
                                    className="text-sm text-gray-500 hover:text-primary"
                                >
                                    Create Account
                                </Link>

                                <Link
                                    to="/verify-email"
                                    className="text-sm text-gray-500 hover:text-primary"
                                >
                                    Verify Email
                                </Link>

                            </div>

                        </div>

                    </div>

                    <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-6 text-center sm:flex-row sm:text-left">

                        <p className="text-xs text-gray-500">
                            © {new Date().getFullYear()} AutoCare.
                            All rights reserved.
                        </p>

                        <p className="text-xs text-gray-500">
                            Vehicle Service & Garage Management System
                        </p>

                    </div>

                </div>

            </footer>

        </div>

    );
};

export default Home;
