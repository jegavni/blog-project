import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const sendOTP = async (email, otp) => {
  try {
    // Step 1: Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Step 2: Mail options
    const mailOptions = {
      from: `"blog project" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "🔐 Your One-Time Password (OTP) Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; padding: 20px;">
          <h2 style="color: #4A90E2;">Your App Name - Email Verification</h2>
          <p>Hello <strong>${email}</strong>,</p>

          <p>We received a request to verify your email address. Please use the following One-Time Password (OTP) to complete your verification:</p>

          <div style="text-align: center; margin: 25px 0;">
            <h1 style="background: #4A90E2; color: white; display: inline-block; padding: 15px 30px; border-radius: 8px; letter-spacing: 3px;">
              ${otp}
            </h1>
          </div>

          <p>This OTP is valid for <strong>5 minutes</strong>. Do not share it with anyone for security reasons.</p>

          <p>If you did not request this verification, you can safely ignore this email.</p>

          <br/>
          <p>Best regards,</p>
          <p><strong>Team blog project</strong></p>
          <hr style="border: none; border-top: 1px solid #ddd;" />
          <small style="color: #888;">This is an automated message, please do not reply.</small>
        </div>
      `,
    };

    // Step 3: Send email
    await transporter.sendMail(mailOptions);
    console.log("✅ OTP email sent successfully!");
    return true;
  } catch (error) {
    console.error("❌ Failed to send OTP email:", error);
    return false;
  }
};
