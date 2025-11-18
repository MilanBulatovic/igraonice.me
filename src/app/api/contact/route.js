import sql from "../utils/sql.js";
import nodemailer from "nodemailer";

// Create Proton SMTP transporter
const createTransporter = () => {
  if (!process.env.PROTON_SMTP_USER || !process.env.PROTON_SMTP_TOKEN) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.PROTON_SMTP_HOST || "mail.protonmail.com",
    port: parseInt(process.env.PROTON_SMTP_PORT || "587"),
    secure: false,
    requireTLS: true,
    auth: {
      user: process.env.PROTON_SMTP_USER,
      pass: process.env.PROTON_SMTP_TOKEN,
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Send email via Proton SMTP
const sendEmail = async ({ name, email, subject, message }) => {
  const transporter = createTransporter();
  if (!transporter) {
    return;
  }

  const recipientEmail = process.env.CONTACT_EMAIL || process.env.PROTON_SMTP_USER;
  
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

  return await transporter.sendMail(mailOptions);
};

// Verify reCAPTCHA token
const verifyRecaptcha = async (token) => {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  
  if (!secretKey || secretKey === 'your-secret-key-here') {
    return { success: true }; // Allow in development if not configured
  }

  if (!token) {
    return { success: false, error: 'Token not provided' };
  }

  try {
    const verifyUrl = 'https://www.google.com/recaptcha/api/siteverify';
    const requestBody = `secret=${encodeURIComponent(secretKey)}&response=${encodeURIComponent(token)}`;

    const response = await fetch(verifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: requestBody,
    });

    if (!response.ok) {
      return { success: false, error: 'API request failed' };
    }

    const data = await response.json();

    if (!data.success) {
      return { success: false, error: 'Verification failed' };
    }

    const minScore = 0.3;
    if (data.score !== undefined && data.score < minScore) {
      return { success: false, error: 'Score too low' };
    }

    return { success: true, score: data.score };
  } catch (error) {
    return { success: false, error: 'Network error' };
  }
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, submissionType, recaptchaToken } = body;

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

    // Verify reCAPTCHA token
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (secretKey && secretKey !== 'your-secret-key-here') {
      const verificationResult = await verifyRecaptcha(recaptchaToken);
      if (!verificationResult.success && process.env.NODE_ENV === 'production') {
        return Response.json(
          { error: "reCAPTCHA verification failed. Please try again." },
          { status: 400 }
        );
      }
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
      await sendEmail({ name, email, subject, message });
    } catch (emailError) {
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

