const express = require("express")
const userController = require("../controllers/User")
const { verifyAdmin } = require("../middleware/VerifyAdmin")
const router = express.Router()

router
    .get("/profile", userController.getById)
    .patch("/update", userController.updateById)

    .get("/", verifyAdmin, userController.getAll)

module.exports = router