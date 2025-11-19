import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
    avatar: { type: String, default: "" }, // ✅ Add this line
  otp: String,
  otpExpires: Date
},{ timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;
