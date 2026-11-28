const User = require("../models/userModel");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const config = require("../config/config");
const sessionModel = require("../models/sessionModel");
const sendEmail = require("../services/emailService");
const otpModel = require("../models/otpModel");
const {generateOTP, getOtpHtml} = require("../utils/utils");

// Register a new user
const register = async (req, res) => {
    try{
        const {username, email, password, phone, role} = req.body;

        const assignedRole = role || "customer";

        if (!["customer", "garageManager"].includes(assignedRole)) {
            return res.status(403).json({
            message: "You are not allowed to register with this role."
        });
    }

        const isAlreadyRegistered = await User.findOne({
            $or: [
                {email},
                {phone}
            ]
        })

        if(isAlreadyRegistered) {
            return res.status(409).json({
            message: "User already exists"
            })
        }

        const hashedPassword = await crypto.createHash("sha256").update(password).digest("hex");

        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            phone,
            role: assignedRole
        })

        const otp = generateOTP();
        const html = getOtpHtml(otp);

        const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

        await otpModel.create({
            email, 
            user: user._id,
            otpHash
        })

        await sendEmail(email, "Your OTP code for verification", `Your OTP code is ${otp}`, html);

        res.status(201).json({
            message: "User registered successfully!",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role,
                verified: user.verified
            },
        });
    } catch(err) {
        res.status(500).json({
            message: "Internal server error",
            error: err.message
        })
    }
}

// Login existing user
const login = async (req, res) => {
    const {email, password} = req.body;

    const user = await User.findOne({
        email
    })

    if(!user) {
        return res.status(404).json({
            message: "Invalid email or password"
        })
    }

    if(!user.verified) {
        return res.status(401).json({
            message: "Email not verified"
        })
    }

    const hashedPassword = await crypto.createHash("sha256").update(password).digest("hex");
    const isPasswordValid = hashedPassword === user.password;

    if(!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid email or password"
        })
    }

    const refreshToken = jwt.sign({
        id: user._id,
        role: user.role
    }, config.JWT_SECRET, {
        expiresIn: "7d"
    })

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session = await sessionModel.create({
        user: user._id,
        refreshTokenHash,
        ip: req.ip,
        userAgent: req.headers["user-agent"]
    })

    const accessToken = jwt.sign({
        id: user._id,
        role: user.role,
        sessionId: session._id
    }, config.JWT_SECRET, {
        expiresIn: "15m"
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
        message: "User loged in successfully!",
        user: {
            username: user.username,
            email: user.email,
            phone: user.phone,
            role: user.role,
        },
        accessToken
    })
}

// Get the details of the logged-in user
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User details fetched successfully!",
            user: {
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role,
                verified: user.verified
            }
        });

    } catch (err) {
        res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
};


const updateProfile = async (req, res) => {
    try {
        const { username, phone } = req.body;

        if (!username || !phone) {
            return res.status(400).json({
                message: "Username and phone are required"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                username,
                phone
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully!",
            user: {
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role,
                verified: user.verified
            }
        });

    } catch (err) {
        res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
};

// Refresh the access token using refresh token

const refreshToken = async (req, res) => {
    try {
        const oldRefreshToken = req.cookies.refreshToken;

        if (!oldRefreshToken) {
            return res.status(401).json({
                message: "Refresh token not found"
            });
        }

        const decoded = jwt.verify(
            oldRefreshToken,
            config.JWT_SECRET
        );

        const refreshTokenHash = crypto
            .createHash("sha256")
            .update(oldRefreshToken)
            .digest("hex");

        const session = await sessionModel.findOne({
            user: decoded.id,
            refreshTokenHash,
            revoked: false
        });

        if (!session) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        // Generate new refresh token
        const newRefreshToken = jwt.sign({
            id: decoded.id,
            role: decoded.role
        }, config.JWT_SECRET, {
            expiresIn: "7d"
        });

        // Update refresh token hash
        const newRefreshTokenHash = crypto
            .createHash("sha256")
            .update(newRefreshToken)
            .digest("hex");

        session.refreshTokenHash = newRefreshTokenHash;
        await session.save();

        // Generate new access token with role
        const accessToken = jwt.sign({
            id: decoded.id,
            role: decoded.role,
            sessionId: session._id
        }, config.JWT_SECRET, {
            expiresIn: "15m"
        });

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Access token refreshed successfully!",
            accessToken
        });

    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired refresh token"
        });
    }
};

const logout = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken) {
        return res.status(401).json({
            message: "Refresh token not found"
        })
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session = await sessionModel.findOne({
        refreshTokenHash,
        revoked: false
    })

    if(!session) {
        return res.status(401).json({
            message: "Invalid refresh token"
        })
    }

    session.revoked = true;
    await session.save();

    res.clearCookie("refreshToken");
    res.status(200).json({
        message: "User logged out successfully!"
    })
}

const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        const otpDoc = await otpModel.findOne({
            email,
            otpHash
        });

        if (!otpDoc) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        const user = await User.findByIdAndUpdate(
            otpDoc.user,
            { verified: true },
            { new: true }
        );

        await otpModel.deleteMany({
            user: otpDoc.user
        });

        return res.status(200).json({
            message: "Email verified successfully!",
            user: {
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role,
                verified: user.verified
            }
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
};

module.exports = {login, logout, register, getMe, updateProfile, refreshToken, verifyEmail};