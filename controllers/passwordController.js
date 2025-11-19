// controllers/passwordController.js
import User from "../models/User.js";
import { sendOTP } from "../utils/sendOTP.js";

// Show "Forgot Password" form
export const forgotPasswordGet = (req, res) => {
  res.render("forgotpassword");
};

// Handle OTP sending
export const forgotPasswordPost = async (req, res) => {
  try {
    let { emailOrPhone } = req.body;
    if (!emailOrPhone) {
      return res.render("forgotpassword", { error: "Please enter email or phone." });
    }

    emailOrPhone = emailOrPhone.trim(); // remove extra spaces

    // Detect email or phone
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailOrPhone);
    const isPhone = /^[0-9]{10}$/.test(emailOrPhone); // adjust regex if needed
console.log(isEmail, isPhone);
    if (!isEmail && !isPhone) {
      return res.render("forgotpassword", {
        error: "Enter a valid email or 10-digit phone number.",
      });
    }

    // Find user
    const user = await User.findOne(
      isEmail ? { email: emailOrPhone } : { phone: emailOrPhone }
    );
console.log(user);
    if (!user) {
      return res.render("forgotpassword", { error: "User not found." });
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    console.log(`OTP for ${emailOrPhone}: ${otp} (expires at ${user.otpExpires})`);

    // Send OTP
    let otpSent = false;
    if (isEmail) {
      otpSent = await sendOTP(user.email, otp);
    } else if (isPhone) {
      otpSent = await sendSMS(user.phone, otp);
    }

    if (!otpSent) {
      return res.render("forgot-password", {
        error: `Failed to send OTP to your ${isEmail ? "email" : "phone"}.`,
      });
    }

    // Mask contact for privacy
    let contactMasked;
    if (isEmail) {
      const [name, domain] = emailOrPhone.split("@");
      contactMasked = name[0] + "***@" + domain;
    } else {
      contactMasked = emailOrPhone.slice(0, 3) + "****" + emailOrPhone.slice(-2);
    }

    // Render verify-otp page
    return res.render("verify-otp", {
      contact: emailOrPhone,       // full contact (used for resend)
      contactMasked,
      isPasswordReset: true,               // masked contact for display
      success: `OTP sent successfully to your ${isEmail ? "email" : "phone"}!`,
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    res.render("forgotpassword", {
      error: "Something went wrong. Please try again.",
    });
  }
};



export const verifyOtpPost = async (req, res) => {
  try {
    const { contact, otp, newPassword } = req.body;

    if (!contact || !otp || !newPassword) {
      return res.render("verify-otp", {
        contact,
        contactMasked: maskContact(contact),
        error: "All fields are required.",
      });
    }

    // Find user by email or phone
    const user = await User.findOne({
      $or: [{ email: contact }, { phone: contact }],
    });

    if (!user) {
      return res.render("verify-otp", {
        contact,
        contactMasked: maskContact(contact),
        error: "User not found.",
      });
    }

    // Check OTP validity
    if (user.otp !== otp) {
      return res.render("verify-otp", {
        contact,
        contactMasked: maskContact(contact),
        error: "Invalid OTP.",
      });
    }

    if (user.otpExpires < Date.now()) {
      return res.render("verify-otp", {
        contact,
        contactMasked: maskContact(contact),
        error: "OTP has expired. Please request a new one.",
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // Clear OTP fields
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    // Render success message
    res.render("login", {
      success: "Password reset successfully! You can now log in.",
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.render("verify-otp", {
      contact: req.body.contact,
      contactMasked: maskContact(req.body.contact),
      error: "Something went wrong. Please try again.",
    });
  }
};

// Helper function to mask contact
function maskContact(contact) {
  if (!contact) return "";
  if (contact.includes("@")) {
    const [name, domain] = contact.split("@");
    return name[0] + "***@" + domain;
  } else {
    return contact.slice(0, 3) + "****" + contact.slice(-2);
  }
}

// Show "Reset Password" form
export const resetPasswordGet = (req, res) => {
  res.render("resetpassword"); // make sure you have reset-password.ejs or similar
};

// Handle actual password reset
export const resetPasswordPost = async (req, res) => {
  const { emailOrPhone, newPassword, otp } = req.body;
  console.log(emailOrPhone, newPassword, otp);
  const user = await User.findOne({ emailOrPhone });

  if (!user) return res.render("resetpassword", { error: "noUser found" });
  if (user.otp !== otp || Date.now() > user.otpExpires) {
    return res.render("resetpassword", { error: "Invalid or expired OTP" });
  }

  user.password = newPassword; // hash before saving in real apps
  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save();

  res.render("login", { success: "Password reset successful! You can now log in." });
};
