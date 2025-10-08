const express = require('express')
const productController = require("../controllers/Product")
const { verifyAdmin } = require("../middleware/VerifyAdmin")
const router = express.Router()

router
    .get("/", productController.getAll)
    .get("/:id", productController.getById)

    .post("/create", verifyAdmin, productController.create)
    .patch("/:id", productController.updateById)
    .patch("/undelete/:id", productController.undeleteById)
    .delete("/:id", productController.deleteById)

module.exports = router