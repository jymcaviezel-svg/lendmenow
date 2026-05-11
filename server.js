import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 5000;
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'applications.json');

app.use(cors());
app.use(express.json({ limit: '20mb' }));

const emailReceiver = process.env.EMAIL_RECEIVER || 'jymcaviezel@gmail.com';
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT || 465),
  secure: true,
  auth:
    process.env.EMAIL_USER && process.env.EMAIL_PASS
      ? {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        }
      : undefined,
});

const sendSubmissionEmail = async (payload) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('EMAIL_USER and EMAIL_PASS are not configured; skipping email send.');
    return false;
  }

  const attachments = [];
  const buildAttachment = (fieldName, fileName, fileData) => {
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

  const licenseAttachment = buildAttachment('driversLicense', payload.driversLicenseName, payload.driversLicenseData);
  const ssnAttachment = buildAttachment('ssn', payload.ssnName, payload.ssnData);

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

  await transporter.sendMail({
    from: `Loan Application <${process.env.EMAIL_USER}>`,
    to: emailReceiver,
    subject: 'New loan application submission',
    html: htmlBody,
    attachments,
  });
  return true;
};

const readData = async () => {
  try {
    await fs.mkdir(dataDir, { recursive: true });
    const content = await fs.readFile(dataFile, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    return [];
  }
};

const writeData = async (data) => {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(data, null, 2), 'utf-8');
};

app.post('/api/progress', async (req, res) => {
  const payload = req.body;
  const draftId = `draft-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const data = await readData();
  data.push({
    type: 'draft',
    draftId,
    payload,
    createdAt: new Date().toISOString(),
  });
  await writeData(data);
  res.json({ draftId });
});

app.get('/api/progress/:draftId', async (req, res) => {
  const { draftId } = req.params;
  const data = await readData();
  const draft = data.find((item) => item.type === 'draft' && item.draftId === draftId);
  if (!draft) {
    return res.status(404).json({ error: 'Draft not found' });
  }
  res.json(draft.payload);
});

app.post('/api/submit', async (req, res) => {
  const payload = req.body;
  const applicationId = `app-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const data = await readData();
  data.push({
    type: 'application',
    applicationId,
    payload,
    submittedAt: new Date().toISOString(),
  });
  await writeData(data);

  let emailSent = false;
  try {
    emailSent = await sendSubmissionEmail(payload);
  } catch (err) {
    console.error('Failed to send submission email:', err);
  }

  res.json({ applicationId, emailSent });
});

app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('EMAIL_USER and EMAIL_PASS are not configured; skipping contact email send.');
    return res.json({ success: true });
  }

  try {
    await transporter.sendMail({
      from: `Contact Form <${process.env.EMAIL_USER}>`,
      to: emailReceiver,
      replyTo: email,
      subject: `New contact form submission from ${name}`,
      html: `
        <h1>New contact form submission</h1>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
        <p><strong>Submitted at:</strong> ${new Date().toISOString()}</p>
      `,
    });
  } catch (err) {
    console.error('Contact email error:', err);
  }

  res.json({ success: true });
});

app.listen(port, () => {
  console.log(`Loan backend listening on http://localhost:${port}`);
});
