const express = require("express");
const app = express();
const config = require("./config/config");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");
const vehicleRoute = require("./routes/vehicleRoute");
const serviceRoute = require("./routes/serviceRoute");
const garageRoute = require("./routes/garageRoute");
const bookingRoute = require("./routes/bookingRoute");
const adminRoute = require("./routes/adminRoute");
const cookieParser = require("cookie-parser");
const PORT = config.PORT
const errorHandler = require("./middlewares/errorMiddleware");

if (config.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(cors({
    origin: config.FRONTEND_URL,
    credentials: true
}));

connectDB();

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
    res.send("Test api")
})

app.use("/api/auth", authRoute);
app.use("/api/vehicle", vehicleRoute);
app.use("/api/service", serviceRoute);
app.use("/api/garage", garageRoute);
app.use("/api/booking", bookingRoute);
app.use("/api/admin", adminRoute);

// Handle unknown routes
app.use((req, res) => {
    return res.status(404).json({
        message: "Route not found"
    });
});

// Centralized error handling
app.use(errorHandler);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${config.NODE_ENV}`);
});