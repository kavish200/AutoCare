
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

import {
    Wrench,
    Mail,
    MailCheck,
    ShieldCheck,
    LoaderCircle,
    AlertCircle,
    CircleCheck,
    ArrowRight,
    Info
} from "lucide-react";

import api from "../services/api";

const VerifyEmail = () => {

    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(
        location.state?.email || ""
    );

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [verified, setVerified] = useState(false);
    const [showResend, setShowResend] = useState(false);
    const [password, setPassword] = useState("");
    const [resending, setResending] = useState(false);
    const [success, setSuccess] = useState("");

    // Handle OTP input
    const handleOtpChange = (e) => {

        const value = e.target.value
            .replace(/\D/g, "")
            .slice(0, 6);

        setOtp(value);
        setError("");
    };

    // Verify email
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading || resending || verified) return;

        setError("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        try {

            setLoading(true);

            await api.post("/auth/verifyEmail", {
                email: email.trim().toLowerCase(),
                otp: otp.trim()
            });

            setVerified(true);
            setOtp("");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Verification failed. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    const handleResendOTP = async (e) => {
        e.preventDefault();
        if (loading || resending || verified) return;
        setError("");
        setSuccess("");
        if (!email.trim() || !password) {
            setError("Enter your registered email and password.");
            return;
        }
        try {
            setResending(true);
            await api.post("/auth/resendOTP", {
                email: email.trim().toLowerCase(), password
            });
            setOtp("");
            setShowResend(false);
            setSuccess("New OTP sent successfully! Check your inbox.");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to resend OTP. Please try again.");
        } finally {
            setPassword("");
            setResending(false);
        }
    };

    return (

        <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8 sm:px-6 sm:py-12">

            {/* AutoCare Branding */}
            <div className="mb-8 flex items-center gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-purple-200">

                    <Wrench size={26} />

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

            {/* Verification Card */}
            <main className="w-full min-w-0 max-w-md rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">

                {verified ? (

                    /* Successful Verification */
                    <div className="text-center">

                        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">

                            <CircleCheck
                                size={52}
                                strokeWidth={1.5}
                            />

                        </div>

                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">

                            Email verified!

                        </h1>

                        <p className="mt-3 text-sm leading-relaxed text-gray-500">

                            Your email has been successfully verified.
                            You can now sign in to your AutoCare account.

                        </p>

                        <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

                            <div className="flex items-center justify-center gap-2 text-emerald-700">

                                <ShieldCheck
                                    size={20}
                                    className="shrink-0"
                                />

                                <span className="text-sm font-semibold">
                                    Email Verification Complete
                                </span>

                            </div>

                            <p className="mt-2 break-all text-xs text-emerald-600">

                                {email.trim().toLowerCase()}

                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/login", {
                                    replace: true
                                })
                            }
                            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
                        >

                            Continue to Login

                            <ArrowRight size={19} />

                        </button>

                    </div>

                ) : (

                    <>

                        {/* Verification Header */}
                        <div className="mb-7 text-center">

                            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-50 text-primary">

                                <MailCheck
                                    size={40}
                                    strokeWidth={1.6}
                                />

                            </div>

                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">

                                Verify your email

                            </h1>

                            <p className="mt-3 text-sm leading-relaxed text-gray-500">

                                Enter the 6-digit verification code
                                sent to your registered email address.

                            </p>

                        </div>

                        {/* Error Message */}
                        {error && (

                            <div
                                role="alert"
                                className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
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

                        {success && (
                            <div role="status" className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
                                <CircleCheck size={19} className="shrink-0" />
                                <p className="min-w-0 break-words">{success}</p>
                            </div>
                        )}

                        {/* Verification Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6"
                        >

                            {/* Email Address */}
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
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setPassword("");
                                            setSuccess("");
                                            setOtp("");
                                            setError("");
                                        }}
                                        placeholder="you@example.com"
                                        autoComplete="email"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        disabled={loading || resending}
                                        required
                                        className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-4 text-base text-gray-800 outline-none focus:border-primary focus:bg-white focus:ring-4 focus:ring-purple-100 disabled:opacity-60"
                                    />

                                </div>

                            </div>

                            {/* OTP Input */}
                            <div>

                                <label
                                    htmlFor="otp"
                                    className="mb-3 block text-sm font-semibold text-gray-700"
                                >

                                    Verification code

                                </label>

                                <div className="relative">

                                    {/* Visual OTP Boxes */}
                                    <div
                                        aria-hidden="true"
                                        className="grid grid-cols-6 gap-1.5 sm:gap-3"
                                    >

                                        {Array.from(
                                            { length: 6 },
                                            (_, index) => (

                                                <div
                                                    key={index}
                                                    className={`flex h-12 min-w-0 items-center justify-center rounded-xl border text-xl sm:h-14 sm:text-2xl font-bold transition-colors ${
                                                        otp[index]
                                                            ? "border-purple-300 bg-purple-50 text-primary"
                                                            : "border-gray-200 bg-gray-50 text-gray-300"
                                                    }`}
                                                >

                                                    {otp[index] || "·"}

                                                </div>

                                            )
                                        )}

                                    </div>

                                    {/* Single Actual Input */}
                                    <input
                                        id="otp"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        value={otp}
                                        onChange={handleOtpChange}
                                        maxLength={6}
                                        pattern="[0-9]{6}"
                                        disabled={loading || resending}
                                        aria-describedby="otp-help"
                                        required
                                        className="absolute inset-0 h-full w-full cursor-text rounded-xl border-0 bg-transparent text-transparent caret-transparent outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed"
                                    />

                                </div>

                                <div
                                    id="otp-help"
                                    className="mt-2 flex flex-wrap items-center justify-between gap-2"
                                >

                                    <p className="text-xs text-gray-500">

                                        Enter or paste your OTP.

                                    </p>

                                    <p className={`text-xs font-medium ${
                                        otp.length === 6
                                            ? "text-emerald-600"
                                            : "text-gray-400"
                                    }`}>

                                        {otp.length}/6 digits

                                    </p>

                                </div>

                            </div>

                            {/* Verify Button */}
                            <button
                                type="submit"
                                disabled={loading || resending || otp.length !== 6}
                                aria-busy={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-100 transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                {loading ? (

                                    <>

                                        <LoaderCircle
                                            size={20}
                                            className="animate-spin"
                                        />

                                        Verifying email...

                                    </>

                                ) : (

                                    <>

                                        <ShieldCheck size={20} />

                                        Verify Email

                                    </>

                                )}

                            </button>

                        </form>

                        {/* Resend OTP Section */}
                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-500">
                                Didn't receive the OTP?{" "}
                                <button type="button" disabled={loading || resending}
                                    onClick={() => {
                                        setShowResend(previous => !previous);
                                        setPassword("");
                                        setError("");
                                        setSuccess("");
                                    }}
                                    className="font-semibold text-primary hover:underline disabled:opacity-50">
                                    {showResend ? "Cancel" : "Resend OTP"}
                                </button>
                            </p>
                            {showResend && (
                                <form onSubmit={handleResendOTP} className="mt-4 space-y-4 rounded-xl border border-purple-100 bg-purple-50 p-4 text-left">
                                    <label htmlFor="resend-password" className="block text-sm font-semibold text-gray-700">Confirm your password</label>
                                    <input id="resend-password" type="password" value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Enter registered password" autoComplete="current-password"
                                        disabled={loading || resending} required
                                        className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-purple-100" />
                                    <button type="submit" disabled={loading || resending || !password} aria-busy={resending}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50">
                                        {resending ? <><LoaderCircle size={18} className="animate-spin" /> Sending OTP...</> : "Send New OTP"}
                                    </button>
                                </form>
                            )}
                        </div>

                        {/* Email Help */}
                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-purple-100 bg-purple-50 p-4">

                            <Info
                                size={19}
                                className="shrink-0 text-primary"
                            />

                            <div className="min-w-0">

                                <p className="text-xs font-semibold text-purple-800">

                                    Can't find the email?

                                </p>

                                <p className="mt-1 text-xs leading-relaxed text-purple-700">

                                    Check your spam or junk folder
                                    and make sure your registered
                                    email address is correct.

                                </p>

                            </div>

                        </div>

                        {/* Login Link */}
                        <p className="mt-7 border-t border-gray-100 pt-6 text-center text-sm text-gray-500">

                            Already verified?{" "}

                            <Link
                                to="/login"
                                className="font-semibold text-primary hover:underline"
                            >

                                Sign In

                            </Link>

                        </p>

                    </>

                )}

            </main>

            {/* Footer */}
            <footer className="mt-8 text-center">

                <p className="text-xs text-gray-400">

                    © {new Date().getFullYear()} AutoCare

                </p>

                <p className="mt-1 text-xs text-gray-400">

                    Vehicle Service & Garage Management

                </p>

            </footer>

        </div>

    );
};

export default VerifyEmail;
