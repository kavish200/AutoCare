
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const verifyToken = async (req, res, next) => {
    const token = req.headers.authorization;

    if (!token || !token.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Token not found, authorization denied"
        });
    }

    const tokenValue = token.split(" ")[1];

    try {
        const decoded = jwt.verify(tokenValue, process.env.JWT_SECRET);

        // Fetch latest user status from database
        const user = await User.findById(decoded.id).select("accountStatus role");

        if (!user) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        if (user.accountStatus === "SUSPENDED") {
            return res.status(403).json({
                message: "Your account has been suspended. Contact Admin."
            });
        }

        req.user = decoded;
        next();

    } catch (err) {
        return res.status(401).json({
            message: "Token is not valid",
            error: err.message
        });
    }
};

module.exports = verifyToken;
