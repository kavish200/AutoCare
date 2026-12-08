const dotenv = require("dotenv");
dotenv.config();

const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REFRESH_TOKEN",
    "GOOGLE_USER"
];

for (const variable of requiredVariables) {
    if (!process.env[variable]) {
        throw new Error(
            `Required environment variable missing: ${variable}`
        );
    }
}

const config = {
    NODE_ENV: process.env.NODE_ENV || "development",

    PORT: process.env.PORT || 3000,

    FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",

    MONGO_URI: process.env.MONGO_URI,

    JWT_SECRET: process.env.JWT_SECRET,

    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,

    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,

    GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,

    GOOGLE_USER: process.env.GOOGLE_USER
};

module.exports = config;