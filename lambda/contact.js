const nodemailer = require('nodemailer');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (err) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid JSON body' }),
    };
  }

  const { name, email, phone, message } = payload;

  if (!name || !email || !message) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Name, email, and message are required' }),
    };
  }

  const emailReceiver = process.env.EMAIL_TO;
  const user = process.env.EMAIL_FROM;

  if (!user) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Email configuration is not set.' }),
    };
  }

  const transporter = nodemailer.createTransporter({
    host: 'email-smtp.us-east-1.amazonaws.com', // SES SMTP endpoint
    port: 587,
    secure: false,
    auth: {
      user: process.env.AKIAQ2ICPPFBRA4ZIFM3,
      pass: process.env.BFmGJWCRwmpGLuygnpglvO4NpNwTg2s4r3Gpbek7N4JG,
    },
  });

  const htmlBody = `
    <h1>New contact form submission</h1>
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
    <p><strong>Message:</strong></p>
    <p>${message.replace(/\n/g, '<br>')}</p>
    <p><strong>Submitted at:</strong> ${new Date().toISOString()}</p>
  `;

  try {
    await transporter.sendMail({
      from: `Contact Form <${user}>`,
      to: emailReceiver,
      replyTo: email,
      subject: `New contact form submission from ${name}`,
      html: htmlBody,
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (err) {
    console.error('Contact email error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send message.' }),
    };
  }
};