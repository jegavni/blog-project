// ===============================================
// 📦 Imports
// ===============================================
import User from "../models/User.js";
import speakeasy from "speakeasy";
import bcrypt from "bcryptjs";
import { sendOTP } from "../utils/sendOTP.js";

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
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).send("User already exists");

    const newUser = new User({ username, email, password });
    await newUser.save();

    res.redirect("/login");
  } catch (err) {
    console.error("❌ Error registering user:", err);
    res.status(500).send("Server error");
  }
};

// ===============================================
// 🔑 Login Controllers
// ===============================================
export const loginGet = (req, res) => {
  res.render("login");
};
 
// loginpost check

export const loginPost = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.render("login", { error: "All fields are required" });
    }

    // 🔍 Check if user exists
    const user = await User.findOne({ username });
    if (!user) {
      return res.render("login", { error: "User not found" });
    }

    // 🔐 Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("login", { error: "Invalid username or password" });
    }

    // ✅ Generate OTP
    const otp = speakeasy.totp({
      secret: "secretKey",
      digits: 6,
    });

    // 📧 Send OTP to user's email
    await sendOTP(user.email, otp);

    // 💾 Save OTP + expiry in DB
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins
    await user.save();

    console.log("Generated OTP:", otp); // For testing

    // 🔁 Redirect to OTP page
    res.redirect(`/auth/verify-otp?email=${encodeURIComponent(user.email)}`);
  } catch (err) {
    console.error("❌ Error logging in:", err);
    return res.render("login", { error: "Server error. Please try again." });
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
