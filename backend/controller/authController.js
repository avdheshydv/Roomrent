const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

// Helper function: User create/login hone par JWT token generate karke response bhejna
const sendTokenResponse = (
  user,
  statusCode,
  res,
  message = "User authenticated successfully",
) => {
  const token = user.generateAuthToken();

  // Sensitive fields response se hata do
  const userData = user.toObject();
  delete userData.password;
  delete userData.otp;
  delete userData.otpExpiry;

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: userData,
  });
};

// Helper: 6-digit OTP generator
const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// @desc    Register a new user & send Email OTP
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, role, preferences } = req.body;

    // 1. Mandatory fields check
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, password, and phone number",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    // 2. Agar verified account pehle se hai toh block karo
    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists. Please login.",
      });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes validity

    if (existingUser && !existingUser.isVerified) {
      // Unverified user dubara try kar raha hai: details update karke naya OTP bhejo
      existingUser.name = name;
      existingUser.password = password; // pre('save') hook hash kar dega
      existingUser.phone = phone;
      existingUser.role = role || "tenant";
      existingUser.preferences = preferences || {};
      existingUser.otp = otp;
      existingUser.otpExpiry = otpExpiry;
      await existingUser.save();
    } else {
      // Naya unverified user create karo
      await User.create({
        name,
        email: normalizedEmail,
        password,
        phone,
        role: role || "tenant",
        preferences: preferences || {},
        isVerified: false,
        otp,
        otpExpiry,
      });
    }

    // 3. Nodemailer se OTP email bhejo
    await sendEmail({
      to: normalizedEmail,
      subject: "RentMate - Verify Your Email OTP",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 500px; margin: auto; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h2 style="color: #1f2937;">Welcome to RentMate, ${name}! 🏠</h2>
          <p style="color: #4b5563;">Use the following 6-digit One-Time Password (OTP) to verify your email address:</p>
          <div style="background: #eff6ff; padding: 14px; text-align: center; border-radius: 6px; margin: 16px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #2563eb;">${otp}</span>
          </div>
          <p style="color: #6b7280; font-size: 13px;">This OTP is valid for <b>10 minutes</b>. Do not share it with anyone.</p>
        </div>
      `,
    });

    res.status(200).json({
      success: true,
      message:
        "OTP sent to your email. Please verify to activate your account.",
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error during registration",
    });
  }
};

// @desc    Verify Email OTP & authenticate user
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please provide both email and OTP",
      });
    }

    // otp aur otpExpiry schema mein select: false hain, isliye +otp +otpExpiry lagana zaroori hai
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+otp +otpExpiry");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please register first.",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified. Please login.",
      });
    }

    if (!user.otp || user.otp !== otp.toString().trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please check your email and try again.",
      });
    }

    if (!user.otpExpiry || user.otpExpiry.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    sendTokenResponse(
      user,
      201,
      res,
      "Email verified & account created successfully",
    );
  } catch (error) {
    console.error("Verify OTP Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error during OTP verification",
    });
  }
};

// @desc    Resend Email OTP
// @route   POST /api/auth/resend-otp
// @access  Public
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide email" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (user.isVerified) {
      return res
        .status(400)
        .json({ success: false, message: "Email is already verified" });
    }

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: normalizedEmail,
      subject: "RentMate - New Verification OTP",
      html: `<p>Hi ${user.name}, your new RentMate verification OTP is: <b>${otp}</b> (valid for 10 minutes).</p>`,
    });

    res.status(200).json({
      success: true,
      message: "New OTP sent to your email",
    });
  } catch (error) {
    console.error("Resend OTP Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to resend OTP",
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check karo ki email aur password dono diye hain ya nahi
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide an email and password",
      });
    }

    // 2. User ko find karo (+password zaroori hai)
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 3. Password match check karo
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. Email verified hai ya nahi check karo
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email OTP before logging in.",
        requiresVerification: true,
        email: user.email,
      });
    }

    // 5. Token generate karke 200 OK response bhejo
    sendTokenResponse(user, 200, res);
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error during login",
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user =
      req.user ||
      (await User.findById(req.user?._id || req.user?.id).select("-password"));
    res.status(200).json({
      success: true,
      user,
      tokenSnippet: req.token
        ? `${req.token.substring(0, 15)}...${req.token.substring(req.token.length - 10)}`
        : undefined,
    });
  } catch (error) {
    console.error("GetMe Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};
