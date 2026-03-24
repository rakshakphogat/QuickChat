import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";

export const signup = async (req, res) => {
    try {
        const { fullName, email, password, bio } = req.body;
        if (!fullName || !email || !password || !bio) {
            return res.json({ success: false, message: "All fields are required." });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.json({ success: false, message: "Email is already registered." });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({
            fullName,
            email,
            password: hashedPassword,
            bio
        });
        const token = generateToken(newUser._id);
        return res.json({ success: true, message: "User registered successfully.", token, userData: newUser });
    } catch (error) {
        console.log("Error during signup:", error.message);
        return res.json({ success: false, message: "Server error during signup." });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.json({ success: false, message: "Email and password are required." });
        }
        const userData = await User.findOne({ email });

        const isPasswordCorrect = await bcrypt.compare(password, userData.password);
        if (!isPasswordCorrect) {
            return res.json({ success: false, message: "Invalid email or password." });
        }
        const token = generateToken(userData._id);
        return res.json({ success: true, message: "User logged in successfully.", token, userData });
    } catch (error) {
        console.log("Error during login:", error.message);
        return res.json({ success: false, message: "Server error during login." });
    }
}

export const checkAuth = async (req, res) => {
    return res.json({ success: true, user: req.user });
}

export const updateProfile = async (req, res) => {
    try {
        const { fullName, bio, profilePic } = req.body;
        const userId = req.user._id;
        let updatedUser;
        if (!profilePic) {
            updatedUser = await User.findByIdAndUpdate(userId, { bio, fullName }, { new: true });
        } else {
            const upload = await cloudinary.uploader.upload(profilePic);
            updatedUser = await User.findByIdAndUpdate(userId, { bio, fullName, profilePic: upload.secure_url }, { new: true });
        }
        return res.json({ success: true, user: updatedUser });
    } catch (error) {
        console.log("Error updating profile:", error.message);
        return res.json({ success: false, message: "Server error during profile update." });
    }
}