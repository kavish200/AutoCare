const User = require("../models/userModel");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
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

        const hashedPassword = await bcrypt.hash(password, 12);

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

    let isPasswordValid = false;

if (/^\$2[aby]\$/.test(user.password)) {

    // Verify bcrypt password
    isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

} else if (/^[a-f0-9]{64}$/i.test(user.password)) {

    // Verify old SHA-256 password
    const hashedPassword = crypto
        .createHash("sha256")
        .update(password)
        .digest("hex");

    isPasswordValid = hashedPassword === user.password;

    // Migrate old password to bcrypt
    if (isPasswordValid) {
        user.password = await bcrypt.hash(password, 12);
        await user.save();
    }
}

    if(!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid email or password"
        })
    }

    console.log("Account status:", user.accountStatus);

    if (user.accountStatus === "SUSPENDED") {
    return res.status(403).json({
        message: "Your account has been suspended. Please contact the administrator."
    });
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

        // Verify refresh token
        const decoded = jwt.verify(
            oldRefreshToken,
            config.JWT_SECRET
        );

        // Hash existing refresh token
        const refreshTokenHash = crypto
            .createHash("sha256")
            .update(oldRefreshToken)
            .digest("hex");

        // Find active session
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

        // Fetch latest user information
        const user = await User.findById(decoded.id)
            .select("accountStatus role verified");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // Prevent suspended users from refreshing tokens
        if (user.accountStatus === "SUSPENDED") {
            return res.status(403).json({
                message: "Your account has been suspended. Please contact the administrator."
            });
        }

        // Check email verification
        if (!user.verified) {
            return res.status(403).json({
                message: "Email not verified"
            });
        }

        // Generate new refresh token
        // Generate unique refresh token
const newRefreshToken = jwt.sign({
    id: user._id,
    role: user.role
}, config.JWT_SECRET, {
    expiresIn: "7d",
    jwtid: crypto.randomUUID()
});

        // Hash new refresh token
        const newRefreshTokenHash = crypto
            .createHash("sha256")
            .update(newRefreshToken)
            .digest("hex");

        // Update session
        // Atomically update the refresh token
const updatedSession = await sessionModel.findOneAndUpdate(
    {
        _id: session._id,
        refreshTokenHash: refreshTokenHash,
        revoked: false
    },
    {
        $set: {
            refreshTokenHash: newRefreshTokenHash
        }
    },
    {
        new: true
    }
);

if (!updatedSession) {
    return res.status(401).json({
        message: "Refresh token is no longer valid. Please login again."
    });
}

        // Generate new access token
        const accessToken = jwt.sign({
            id: user._id,
            role: user.role,
            sessionId: session._id
        }, config.JWT_SECRET, {
            expiresIn: "15m"
        });

        // Set new refresh token cookie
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