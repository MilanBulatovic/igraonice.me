import sql from "../utils/sql.js";
import nodemailer from "nodemailer";

// Create Proton SMTP transporter
const createTransporter = () => {
  if (!process.env.PROTON_SMTP_USER || !process.env.PROTON_SMTP_TOKEN) {
    console.warn("Proton SMTP credentials not configured. Email sending will be disabled.");
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.PROTON_SMTP_HOST || "mail.protonmail.com",
    port: parseInt(process.env.PROTON_SMTP_PORT || "587"),
    secure: false, // false for 587 (STARTTLS), true for 465 (SSL)
    requireTLS: true, // Require TLS for port 587
    auth: {
      user: process.env.PROTON_SMTP_USER,
      pass: process.env.PROTON_SMTP_TOKEN, // SMTP token from Proton
    },
    tls: {
      // Do not fail on invalid certificates
      rejectUnauthorized: false
    }
  });
};

// Send email via Proton SMTP
const sendEmail = async ({ name, email, subject, message }) => {
  console.log("Attempting to send email...");
  console.log("SMTP Config:", {
    host: process.env.PROTON_SMTP_HOST,
    port: process.env.PROTON_SMTP_PORT,
    secure: process.env.PROTON_SMTP_SECURE,
    user: process.env.PROTON_SMTP_USER,
    hasToken: !!process.env.PROTON_SMTP_TOKEN
  });

  const transporter = createTransporter();
  if (!transporter) {
    console.warn("Email transporter not available. Skipping email send.");
    return;
  }

  const recipientEmail = process.env.CONTACT_EMAIL || process.env.PROTON_SMTP_USER;
  console.log("Sending email to:", recipientEmail);
  
  const mailOptions = {
    from: `"${name}" <${process.env.PROTON_SMTP_USER}>`,
    replyTo: email,
    to: recipientEmail,
    subject: `[Kontakt Forma] ${subject}`,
    text: `
Nova poruka sa kontakt forme:

Ime: ${name}
Email: ${email}
Tema: ${subject}

Poruka:
${message || "Nema poruke"}
    `.trim(),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Nova poruka sa kontakt forme</h2>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Ime:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Tema:</strong> ${subject}</p>
        </div>
        ${message ? `
        <div style="background-color: #fff; padding: 20px; border-left: 4px solid #FF5A5F; margin: 20px 0;">
          <h3 style="color: #333; margin-top: 0;">Poruka:</h3>
          <p style="white-space: pre-wrap; color: #666;">${message}</p>
        </div>
        ` : ''}
      </div>
    `,
  };

  try {
    console.log("Sending email with options:", { to: mailOptions.to, subject: mailOptions.subject });
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    console.log("Email response:", info.response);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response
    });
    throw error;
  }
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, submissionType } = body;

    if (!name || !email || !subject) {
      return Response.json(
        { error: "Name, email, and subject are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Save to database
    const result = await sql`
      INSERT INTO contact_submissions (
        name, email, subject, message, submission_type
      )
      VALUES (
        ${name}, ${email}, ${subject}, ${message || null}, ${submissionType || 'listing_request'}
      )
      RETURNING *
    `;

    // Send email via Proton SMTP (non-blocking - don't fail if email fails)
    try {
      console.log("Attempting to send email for submission:", { name, email, subject });
      await sendEmail({ name, email, subject, message });
      console.log("Email sent successfully for submission");
    } catch (emailError) {
      console.error("Failed to send email, but submission was saved:", emailError);
      console.error("Email error details:", {
        message: emailError.message,
        code: emailError.code,
        stack: emailError.stack
      });
      // Continue even if email fails - submission is saved in database
    }

    return Response.json(
      { success: true, submission: result[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating contact submission:", error);
    return Response.json(
      { 
        error: "Failed to create contact submission",
        message: error.message || "Unknown error",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

