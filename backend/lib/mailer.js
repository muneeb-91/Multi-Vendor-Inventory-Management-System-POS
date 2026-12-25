import nodemailer from "nodemailer";

let cachedTransporter = null;

const getTransporter = () => {
  if (cachedTransporter) return cachedTransporter;

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    throw "Email service is not configured. Please contact the administrator.";
  }

  const port = Number(process.env.SMTP_PORT) || 465;
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return cachedTransporter;
};

const fromAddress = () => process.env.SMTP_FROM || process.env.SMTP_USER;

export const sendOtpEmail = async (to, code, purpose = "verification") => {
  const transporter = getTransporter();
  const minutes = Number(process.env.OTP_EXPIRES_MINUTES) || 10;
  const title = purpose === "login" ? "Login Verification Code" : "Verify Your Email";
  const subject = `${title} - StockFlow`;

  await transporter.sendMail({
    from: fromAddress(),
    to,
    subject,
    text: `Your StockFlow ${purpose} code is ${code}. It expires in ${minutes} minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111827;">
        <h2 style="margin:0 0 8px;font-size:20px;">${title}</h2>
        <p style="margin:0 0 20px;color:#6B7280;font-size:14px;">Use the code below to continue with your StockFlow account.</p>
        <div style="background:#F3F4F6;border-radius:10px;padding:20px;text-align:center;margin-bottom:20px;">
          <span style="font-size:32px;font-weight:700;letter-spacing:8px;color:#059669;">${code}</span>
        </div>
        <p style="margin:0 0 8px;font-size:13px;">This code expires in <strong>${minutes} minutes</strong>.</p>
        <p style="margin:0;font-size:13px;color:#6B7280;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};

export const sendVendorStatusEmail = async (to, shopName, status) => {
  try {
    const transporter = getTransporter();
    const messages = {
      active: "Your vendor account has been approved and is now active.",
      rejected: "Your vendor application was rejected. Please contact support for details.",
      suspended: "Your vendor account has been suspended. Please contact support for details.",
    };
    await transporter.sendMail({
      from: fromAddress(),
      to,
      subject: `Vendor Application ${status.charAt(0).toUpperCase() + status.slice(1)} - StockFlow`,
      text: `Hello ${shopName},\n\n${messages[status] || `Your account status is now ${status}.`}`,
    });
  } catch (error) {
    console.error("Failed to send vendor status email:", error.message || error);
  }
};
