const nodemailer = require("nodemailer");

const createTransporter = (port, secure) =>
  nodemailer.createTransport({
    host: "smtp.gmail.com",
    port,
    secure,
    family: 4,
    auth: {
      user: process.env.EMAIL_USER.trim(),
      pass: process.env.EMAIL_PASS.replace(/\s+/g, ""),
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error(
      "EMAIL_USER and EMAIL_PASS environment variables are not configured"
    );
  }

  const mailOptions = {
    from: `"RentMate" <${process.env.EMAIL_USER.trim()}>`,
    to,
    subject,
    html,
  };

  try {
    const transporter = createTransporter(465, true);
    return await transporter.sendMail(mailOptions);
  } catch (err) {
    const isNetworkOrTimeout = [
      "ETIMEDOUT",
      "ESOCKET",
      "ECONNREFUSED",
      "ECONNRESET",
      "ENOTFOUND",
    ].includes(err.code);

    if (!isNetworkOrTimeout) {
      throw err;
    }

    // Fallback to STARTTLS on port 587 if port 465 is blocked or timed out
    const fallbackTransporter = createTransporter(587, false);
    return await fallbackTransporter.sendMail(mailOptions);
  }
};

module.exports = sendEmail;
