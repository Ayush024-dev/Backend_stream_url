import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"

const AdminUserSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: [true, "please provide your email"],
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, "Please provide a password"],
    },
    AccessToken: String
}, { timestamps: true })

AdminUserSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next()

    this.password = await bcrypt.hash(this.password, 10);
    next();
})

AdminUserSchema.methods.generateAccessToken= async function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}

AdminUserSchema.methods.isPasswordCorrect= async function (password) {
    return bcrypt.compare(password, this.password)
}

const Admin=mongoose.model("Admin", AdminUserSchema);

export default Admin
