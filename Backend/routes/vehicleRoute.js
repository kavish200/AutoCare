const express = require("express");
const {createVehicle, getVehicles, getVehicleById, updateVehicle, deleteVehicle} = require("../controllers/vehicleController");
const router = express.Router();
const authorizeRole = require("../middlewares/roleMiddleware");
const verifyToken = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validationMiddleware");
const { vehicleSchema } = require("../validators/vehicleValidator");
const validateObjectId = require("../middlewares/validateObjectIdMiddleware");

router.post("/createVehicle", verifyToken, authorizeRole("customer"), validate(vehicleSchema), createVehicle);
router.get("/getVehicles", verifyToken, authorizeRole("customer"), getVehicles);
router.get("/getVehicle/:id", verifyToken, authorizeRole("customer"), validateObjectId, getVehicleById);
router.put("/updateVehicle/:id", verifyToken, authorizeRole("customer"), validateObjectId, validate(vehicleSchema), updateVehicle);
router.delete("/deleteVehicle/:id", verifyToken, authorizeRole("customer"), validateObjectId, deleteVehicle);

module.exports = router;