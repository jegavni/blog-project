if (emailOrPhone.includes("@")) {
  const emailSent = await sendOTP(user.email, otp);
  if (!emailSent)
    return res.render("forgotPassword", { error: "Failed to send OTP email" });
} else {
  const smsSent = await sendSMS(user.phone, otp);
  if (!smsSent)
    return res.render("forgotPassword", { error: "Failed to send OTP SMS" });
}


