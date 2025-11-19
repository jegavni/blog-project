import User from "../models/User.js";
import { sendOTP } from "../utils/sendOTP.js";

/**
 * @desc Resend OTP
 * @route POST /api/otp/resend-otp
 * @access Public
 */
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required." });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found." });

    // If OTP still active, prevent new OTP generation
    if (user.otp && user.otpExpires > Date.now()) {
      const remaining = Math.floor((user.otpExpires - Date.now()) / 1000);
      return res.status(400).json({
        error: `Please wait ${remaining} seconds before requesting a new OTP.`,
      });
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // valid for 10 mins
    await user.save();

    const emailSent = await sendOTP(user.email, otp);
    if (!emailSent)
      return res.status(500).json({ error: "Failed to resend OTP." });

    res.json({ message: "New OTP sent successfully!" });
  } catch (err) {
    console.error("Error in resendOTP:", err);
    res.status(500).json({ error: "Server error." });
  }
};

/**
 * @desc Verify OTP
 * @route POST /api/otp/verify-otp
 * @access Public
 */
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ error: "Email and OTP are required." });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found." });

    // Check OTP expiration
    if (!user.otp || user.otpExpires < Date.now()) {
      return res
        .status(400)
        .json({ error: "OTP expired. Please request a new one." });
    }

    // Validate OTP
    if (user.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP." });
    }

    // ✅ OTP verified successfully
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.json({ message: "OTP verified successfully!" });
  } catch (err) {
    console.error("Error in verifyOTP:", err);
    res.status(500).json({ error: "Server error." });
  }
};
