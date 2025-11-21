// ===============================================
// 📦 Imports
// ===============================================
import User from "../models/User.js";
import speakeasy from "speakeasy";
import bcrypt from "bcryptjs";
import { sendOTP } from "../utils/sendOTP.js";
import path from "path";

// ===============================================
// 🧑‍💼 Admin Dashboard Controller
// ===============================================
export const adminDashboardGet = (req, res) => {
  res.render("adminDashboard", { user: req.session.user });
};

// ===============================================
// 📝 Register Controllers
// ===============================================
export const registerGet = (req, res) => {
  res.render("register");
};

export const registerPost = async (req, res) => {
  try {
    const { username, email, password, phone, countryCode, role } = req.body;

    // Combine country code with phone number
    const fullPhone = `${countryCode}${phone}`;

    // Validate fields
    if (!username || !email || !password || !phone || !role) {
      return res.render("register", { error: "All fields are required" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("register", { error: "User already exists" });
    }

    // Handle avatar upload
    let avatarPath = "";
    if (req.files && req.files.avatar) {
      const avatar = req.files.avatar;
      const uploadPath = path.join("public/uploads", avatar.name);
      await avatar.mv(uploadPath);

      avatarPath = "/uploads/" + avatar.name;
    }

    // Create user
    const newUser = new User({
      username,
      email,
      password,    // hashed automatically via pre-save hook
      phone: fullPhone,
      role,
      avatar: avatarPath
    });

    await newUser.save();

res.render("login", { success: "User registered successfully!", error: null });


  } catch (err) {
    console.error("❌ Error registering user:", err);
    res.render("register", { error: "Server error" });
  }
};

// ===============================================
// 🔑 Login Controllers
// ===============================================
export const loginGet = (req, res) => {
  res.render("login");
};
 
// loginpost check

import jwt from "jsonwebtoken";
import { Console } from "console";

// OTP generator
const generateOTP = () => Math.floor(100000 + Math.random() * 900000);

export const loginPost = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.render("login", { error: "All fields are required" });
    }

    // find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.render("login", { error: "User not found" });
    }

    // check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render("login", { error: "Incorrect password" });
    }

    // -----------------------------------
    // ✅ Generate and Save OTP
    // -----------------------------------
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 min
    console.log("Generated OTP for user:", otp);
    await user.save();

    // -----------------------------------
    // ✅ Send OTP Email using your sendOTP()
    // -----------------------------------
    const emailSent = await sendOTP(user.email, otp);
    if (!emailSent) {
      return res.render("login", { error: "Failed to send OTP. Try again." });
    }

    // -----------------------------------
    // ✅ Create JWT (5 min)
    // -----------------------------------
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "5m" }
    );

    // -----------------------------------
    // ✅ Set JWT cookie
    // -----------------------------------
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      maxAge: 5 * 60 * 1000, // optional
    });

    // -----------------------------------
    // Redirect to OTP Verification Page
    // -----------------------------------
    return res.redirect("/auth/verify-otp?email=" + encodeURIComponent(user.email));

  } catch (error) {
    console.error("Login Error:", error);
    res.render("login", { error: "Server error" });
  }
};






// ===============================================
// 🚪 Logout Controller
// ===============================================
export const logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/auth/login");
  });
};

// ===============================================
// 🔐 OTP Verification Controllers
// ===============================================
export const verifyOtpGet = (req, res) => {
  const contact = req.query.email || req.query.contact; // from redirect
  const contactMasked = maskContact(contact);

  res.render("verify-otp", {
    contact,
    contactMasked,
    isPasswordReset: false,
    error: null
  });
};


// ==========================
// POST /auth/verify-otp

export const verifyOtpPost = async (req, res) => {
  try {
    const { contact, otp, newPassword } = req.body;

    // Find user by email or phone
    const user = await User.findOne({
      $or: [{ email: contact }, { phone: contact }],
    });

    if (!user) {
      return res.status(404).render("verify-otp", {
        contact,
        contactMasked: maskContact(contact),
        isPasswordReset: !!newPassword,
        error: "User not found.",
      });
    }

    // Check if OTP exists and is valid
    if (!user.otp || user.otpExpires < Date.now()) {
      return res.status(400).render("verify-otp", {
        contact,
        contactMasked: maskContact(contact),
        isPasswordReset: !!newPassword,
        error: "OTP expired. Please request a new one.",
      });
    }

    // Check if OTP matches
    if (user.otp !== otp) {
      return res.status(400).render("verify-otp", {
        contact,
        contactMasked: maskContact(contact),
        isPasswordReset: !!newPassword,
        error: "Invalid OTP. Please try again.",
      });
    }

    // ✅ OTP verified — clear OTP data
    user.otp = null;
    user.otpExpires = null;

    // Handle password reset case
    if (newPassword) {
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      await user.save();

      return res.render("login", {
        success: "Password reset successful. Please log in.",
      });
    }

    // ✅ Normal login case — create session
    await user.save();
    req.session.user = {
      _id: user._id.toString(),
      username: user.username,
      role: user.role,
    };

    res.redirect("/posts"); // redirect to admin dashboard or homepage
  } catch (err) {
    console.error("❌ Error verifying OTP:", err);
    res.status(500).send("Server error");
  }
};

// ===============================
// 🧩 Utility function: Mask contact info
// ===============================
function maskContact(contact) {
  if (!contact) return "";
  if (contact.includes("@")) {
    const [user, domain] = contact.split("@");
    return user.slice(0, 2) + "****@" + domain;
  }
  // Phone case
  return contact.slice(0, -2).replace(/\d/g, "*") + contact.slice(-2);
}
