const express =  require("express")
const authController = require("../controller/auth.controler")
//const loginUser = require("../controller/auth.controler")

const router =  express.Router()

router.post('/register', authController.registerUser)
router.post("/loginUser", authController.loginUser)
router.post("/logoutUser",authController.logoutUser)

module.exports = router;