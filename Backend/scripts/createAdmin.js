const mongoose = require("mongoose");
const crypto = require("crypto");

const connectDB = require("../config/db");
const User = require("../models/userModel");

const createAdmin = async () => {
    try {
        // Read Admin details from environment variables
        const username = process.env.ADMIN_USERNAME;
        const email = process.env.ADMIN_EMAIL?.toLowerCase();
        const password = process.env.ADMIN_PASSWORD;
        const phone = Number(process.env.ADMIN_PHONE);

        // Validate required details
        if (!username || !email || !password || !process.env.ADMIN_PHONE) {
            throw new Error("Please provide all ADMIN environment variables.");
        }

        if (!Number.isSafeInteger(phone) || phone <= 0) {
            throw new Error("ADMIN_PHONE must be a valid number.");
        }

        if (password.length < 8) {
            throw new Error("Admin password must contain at least 8 characters.");
        }

        await connectDB();

        // Prevent duplicate account creation
        const existingUser = await User.findOne({
            $or: [
                { email },
                { phone }
            ]
        });

        if (existingUser) {
            console.log("An account with this email or phone already exists.");
            console.log("No account was created or modified.");
            return;
        }

        // Use the same hashing method as the current login system
        const hashedPassword = crypto
            .createHash("sha256")
            .update(password)
            .digest("hex");

        const admin = await User.create({
            username,
            email,
            password: hashedPassword,
            phone,
            role: "admin",
            verified: true
        });

        console.log("Admin account created successfully!");
        console.log("Admin email:", admin.email);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
