const sessionModel = require("../models/sessionModel");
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
        const decoded = jwt.verify(
            tokenValue,
            process.env.JWT_SECRET
        );

        // Fetch latest user status from database
        const user = await User.findById(decoded.id)
            .select("accountStatus role");

        if (!user) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        // Check account suspension
        if (user.accountStatus === "SUSPENDED") {
            return res.status(403).json({
                message: "Your account has been suspended. Contact Admin."
            });
        }

        // Check whether token contains a session ID
        if (!decoded.sessionId) {
            return res.status(401).json({
                message: "Invalid access token."
            });
        }

        // Validate active session
        const session = await sessionModel.findOne({
    _id: decoded.sessionId,
    user: decoded.id,
    revoked: false,
    expiresAt: { $gt: new Date() }
});

        if (!session) {
            return res.status(401).json({
                message: "Session expired or revoked. Please login again."
            });
        }

        // Attach authenticated user
        req.user = {
            ...decoded,
            role: user.role
        };

        next();

    } catch (err) {
    if (
        err.name === "TokenExpiredError" ||
        err.name === "JsonWebTokenError" ||
        err.name === "NotBeforeError"
    ) {
        return res.status(401).json({
            message: "Invalid or expired access token."
        });
    }

    return next(err);
}
};

module.exports = verifyToken;