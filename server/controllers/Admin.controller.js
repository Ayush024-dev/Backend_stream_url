import Admin from "../models/AdminUser.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { AsyncHandler } from "../utils/asyncHandler.js";


const GenerateAccessToken = async (userid) => {
    try {
        const user = await Admin.findById(userid)
        const accessToken = user.generateAccessToken()

        user.AccessToken = accessToken;
        await user.save({ validateBeforeSave: false });

        return accessToken


    } catch (error) {
        console.log(error);
        throw new ApiError(500, error.message)
    }
}

const registerUser = AsyncHandler(async (req, res) => {
    try {
        const { email, password, confirm_password } = req.body;

        if (
            [email, password, confirm_password].some((field) => field?.trim() === "")
        ) {
            throw new ApiError(400, "All fields are required")
        }

        const existedUser = await Admin.findOne({ email });
        if (existedUser) throw new ApiError(409, "Admin already exists, Please login");

        if (password != confirm_password) throw new ApiError(409, "Passwords don't match");

        const admin = await Admin.create({
            email,
            password
        })

        console.log(admin);

        const createdAdmin = await Admin.findById(admin._id).select(
            "-password"
        )

        return res.status(201).json(
            new ApiResponse(200, createdAdmin, "Admin Registered Successfully!!")
        )


    } catch (error) {
        console.log(error);
        throw new ApiError(500, error?.message || "Could not Signup!!")
    }
})

const loginUser = AsyncHandler(async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) throw new ApiError(404, "All fields are required!!");

        const admin = await Admin.findOne({ email: email });

        if (!admin) throw new ApiError(404, "Admin doesn't exist, Please register!!");

        const PasswordCorrect = await admin.isPasswordCorrect(password);

        if (!PasswordCorrect) throw new ApiError(409, "Bad Credentials!!");

        const accessToken = await GenerateAccessToken(admin._id);

        admin.AccessToken = accessToken;

        await admin.save({ validateBeforeSave: false });

        const loggedInAdmin = await Admin.findById(admin._id).select("-password -AccessToken");

        const options = {
            httpOnly: true,
            secure: true,
            maxAge: 10 * 24 * 60 * 60 * 1000 // 10 days
        };

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .json(
                new ApiResponse(
                    200,
                    {
                        user: loggedInAdmin,
                        accessToken
                    },
                    "Admin logged In Successfully"
                )
            );
    } catch (error) {
        console.log(error);
        throw new ApiError(500, error?.message || "Could not login!")
    }
})


export {
    registerUser,
    loginUser
}