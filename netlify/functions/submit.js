import nodemailer from 'nodemailer';

const buildAttachment = (fileName, fileData) => {
  if (!fileName || !fileData) return null;
  const parts = fileData.split(',');
  const meta = parts[0] || '';
  const content = parts[1] || '';
  const contentTypeMatch = meta.match(/data:(.+);base64/);
  return {
    filename: fileName,
    content,
    encoding: 'base64',
    contentType: contentTypeMatch ? contentTypeMatch[1] : 'application/octet-stream',
  };
};

export const handler = async (event) => {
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

  const emailReceiver = process.env.EMAIL_RECEIVER || 'jymcaviezel@gmail.com';
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Email credentials are not configured.' }),
    };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT || 465),
    secure: true,
    auth: { user, pass },
  });

  const attachments = [];
  const licenseAttachment = buildAttachment(payload.driversLicenseName, payload.driversLicenseData);
  const ssnAttachment = buildAttachment(payload.ssnName, payload.ssnData);

  if (licenseAttachment) attachments.push(licenseAttachment);
  if (ssnAttachment) attachments.push(ssnAttachment);

  const htmlBody = `
    <h1>New loan application received</h1>
    <p><strong>Name:</strong> ${payload.name || 'N/A'}</p>
    <p><strong>Email:</strong> ${payload.email || 'N/A'}</p>
    <p><strong>Phone:</strong> ${payload.phone || 'N/A'}</p>
    <p><strong>Income:</strong> ${payload.income || 'N/A'}</p>
    <p><strong>Loan purpose:</strong> ${payload.purpose || 'N/A'}</p>
    <p><strong>Loan amount:</strong> ${payload.amount || 'N/A'}</p>
    <p><strong>Term:</strong> ${payload.term || 'N/A'} years</p>
    <p><strong>APR:</strong> ${payload.apr || 'N/A'}%</p>
    <p><strong>Submission time:</strong> ${new Date().toISOString()}</p>
  `;

  try {
    await transporter.sendMail({
      from: `Loan Application <${user}>`,
      to: emailReceiver,
      subject: 'New loan application submission',
      html: htmlBody,
      attachments,
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (err) {
    console.error('Netlify submit error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send email.' }),
    };
  }
};
