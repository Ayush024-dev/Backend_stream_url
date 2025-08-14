import express from "express"

import { loginUser, registerUser } from "../controllers/Admin.controller.js";


const router = express.Router();

// Signup routes
router.route('/Signup').post(
    registerUser
)

// login route
router.route('/login').post(
    loginUser
)

export default router;