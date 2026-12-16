import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getApplicationDocument,
  getApplicationDocumentsWithContent,
  getStorageInfo,
  listApplications,
  updateApplicationStatus,
  updateEmailStatuses,
} from './server/database.js';
import {
  getGmailConfig,
  sendApplicationEmailsViaGmail,
  sendContactInquiryViaGmail,
  sendNewsletterConfirmationViaGmail,
} from './server/mailer.js';

const app = express();
const primaryPort = Number(
  process.env.API_PORT || process.env.PORT || process.env.DEFAULT_APP_PORT || 3000,
);
const fallbackPort = Number(process.env.DEFAULT_APP_PORT || 3000);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const allowedStatuses = new Set(['Pending', 'Interview Scheduled', 'Approved', 'Rejected', 'Archived']);
const allowedEmailStatuses = new Set(['sent', 'failed', 'not_configured']);
const activeAdminSessions = new Map();
const loginAttempts = new Map();
const submissionAttempts = new Map();

if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
  app.set('trust proxy', 1);
}

const jsonParser = express.json({ limit: '100kb' });
app.use((req, res, next) => {
  if (req.readableEnded && req.body !== undefined) {
    return next();
  }
  return jsonParser(req, res, next);
});
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store');
  } else if (req.path.startsWith('/assets/')) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (req.path === '/robots.txt' || req.path === '/sitemap.xml') {
    res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  }
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 3,
    fields: 24,
    parts: 27,
    fieldSize: 10 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);
    if (!allowedTypes.has(file.mimetype)) {
      callback(new Error('Documents must be PDF, JPG, or PNG files.'));
      return;
    }
    callback(null, true);
  },
});

const isAdminConfigured = () => (
  Boolean(process.env.ADMIN_PASSWORD) &&
  process.env.ADMIN_PASSWORD.length >= 12 &&
  Boolean(process.env.ADMIN_SESSION_SECRET) &&
  process.env.ADMIN_SESSION_SECRET.length >= 32
);

const setAdminCookie = (res, value, maxAge) => {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `vibit_admin=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`,
  );
};

const signatureForSession = (expiry, nonce) => crypto
  .createHmac('sha256', process.env.ADMIN_SESSION_SECRET)
  .update(`${expiry}.${nonce}`)
  .digest('hex');

const requireAdmin = (req, res, next) => {
  if (!isAdminConfigured()) {
    return res.status(503).json({ ok: false, error: 'Admin access is not configured on this server.' });
  }

  const cookies = Object.fromEntries(
    (req.headers.cookie || '')
      .split(';')
      .map((cookie) => cookie.trim().split(/=(.*)/s, 2))
      .filter(([name, value]) => name && value !== undefined),
  );
  const [expiry, nonce, signature] = (cookies.vibit_admin || '').split('.');
  const expected = expiry && nonce ? signatureForSession(expiry, nonce) : '';
  const validSignature = signature && expected &&
    signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

  if (
    !validSignature ||
    Number(expiry) <= Date.now() ||
    activeAdminSessions.get(nonce) !== Number(expiry)
  ) {
    return res.status(401).json({
      ok: false,
      configured: true,
      authenticated: false,
      error: 'Please sign in to access the registrar portal.',
    });
  }

  req.adminSessionNonce = nonce;
  next();
};

const isRateLimited = (map, key, limit, windowMs) => {
  const now = Date.now();
  if (map.size > 10000) {
    for (const [entryKey, timestamps] of map) {
      if (!timestamps.some((timestamp) => now - timestamp < windowMs)) map.delete(entryKey);
    }
  }
  const attempts = (map.get(key) || []).filter((timestamp) => now - timestamp < windowMs);
  if (attempts.length >= limit) {
    map.set(key, attempts);
    return true;
  }
  attempts.push(now);
  map.set(key, attempts);
  return false;
};

const validEmail = (email) => (
  typeof email === 'string' &&
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
);

const validateApplication = (body) => {
  const application = {
    fullName: String(body.fullName || '').trim(),
    email: String(body.email || '').trim().toLowerCase(),
    phone: String(body.phone || '').trim(),
    nationalId: String(body.nationalId || 'To provide on campus').trim(),
    dateOfBirth: String(body.dateOfBirth || 'Not specified').trim(),
    address: String(body.address || 'Kenya').trim(),
    parentName: String(body.parentName || 'Not specified').trim(),
    parentPhone: String(body.parentPhone || 'Not specified').trim(),
    parentRelationship: String(body.parentRelationship || 'Not specified').trim(),
    courseId: String(body.courseId || '').trim(),
    courseName: String(body.courseName || '').trim(),
    priorExperience: String(body.priorExperience || 'none').trim(),
    academicGrade: String(body.academicGrade || 'Open Practical').trim(),
    motivation: String(body.motivation || 'Direct enrollment applicant').trim(),
  };
  const limits = {
    fullName: 120,
    phone: 40,
    nationalId: 80,
    dateOfBirth: 40,
    address: 240,
    parentName: 120,
    parentPhone: 40,
    parentRelationship: 80,
    courseId: 100,
    courseName: 200,
    priorExperience: 80,
    academicGrade: 80,
    motivation: 5000,
  };
  const errors = [];

  if (application.fullName.length < 2) errors.push('Enter your full name.');
  if (!validEmail(application.email)) errors.push('Enter a valid email address for your confirmation.');
  if (application.phone.length < 6 || application.phone.length > limits.phone) errors.push('Enter a valid phone number.');
  if (!application.courseId || !application.courseName) errors.push('Select a course.');

  for (const [field, maxLength] of Object.entries(limits)) {
    if (application[field].length > maxLength) {
      errors.push(`${field} must be ${maxLength} characters or fewer.`);
    }
  }

  return { application, errors };
};

const verifyUploadedFiles = (files) => {
  const signatures = {
    'application/pdf': (buffer) => buffer.subarray(0, 5).toString() === '%PDF-',
    'image/jpeg': (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
    'image/png': (buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  };

  return files.map((file) => {
    if (!signatures[file.mimetype]?.(file.buffer)) {
      throw new Error(`The file "${file.originalname}" does not match its declared file type.`);
    }
    return {
      ...file,
      fieldName: file.fieldname,
      originalname: path.basename(file.originalname.replace(/\\/g, '/')).replace(/[\r\n"]/g, '').slice(0, 180),
    };
  });
};

app.get('/api/admin/session', (req, res) => {
  if (!isAdminConfigured()) {
    return res.json({ ok: true, configured: false, authenticated: false });
  }
  return requireAdmin(req, res, () => res.json({ ok: true, configured: true, authenticated: true }));
});

app.post('/api/admin/login', (req, res) => {
  if (!isAdminConfigured()) {
    return res.status(503).json({
      ok: false,
      error: 'Admin access is not configured. Set a 12-character ADMIN_PASSWORD and 32-character ADMIN_SESSION_SECRET on the server.',
    });
  }
  if (isRateLimited(loginAttempts, req.ip || 'unknown', 8, 15 * 60 * 1000)) {
    return res.status(429).json({ ok: false, error: 'Too many sign-in attempts. Try again in 15 minutes.' });
  }

  const submittedPassword = typeof req.body?.password === 'string' ? req.body.password : '';
  const configuredPassword = Buffer.from(process.env.ADMIN_PASSWORD);
  const providedPassword = Buffer.from(submittedPassword);
  const validPassword = configuredPassword.length === providedPassword.length &&
    crypto.timingSafeEqual(configuredPassword, providedPassword);

  if (!validPassword) {
    return res.status(401).json({ ok: false, error: 'The admin password is incorrect.' });
  }

  const expiry = Date.now() + 8 * 60 * 60 * 1000;
  const nonce = crypto.randomBytes(24).toString('hex');
  for (const [sessionNonce, sessionExpiry] of activeAdminSessions) {
    if (sessionExpiry <= Date.now()) activeAdminSessions.delete(sessionNonce);
  }
  activeAdminSessions.set(nonce, expiry);
  setAdminCookie(res, `${expiry}.${nonce}.${signatureForSession(expiry, nonce)}`, 8 * 60 * 60);
  return res.json({ ok: true });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  activeAdminSessions.delete(req.adminSessionNonce);
  setAdminCookie(res, '', 0);
  return res.json({ ok: true });
});

app.post(
  '/api/applications',
  (req, res, next) => {
    if (isRateLimited(submissionAttempts, req.ip || 'unknown', 10, 60 * 60 * 1000)) {
      return res.status(429).json({ ok: false, error: 'Too many applications were submitted from this connection. Please contact admissions.' });
    }
    return next();
  },
  upload.fields([
    { name: 'enrollmentFormFile', maxCount: 1 },
    { name: 'idPassportFile', maxCount: 1 },
    { name: 'kcseCertFile', maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const { application, errors } = validateApplication(req.body || {});
      if (errors.length) {
        return res.status(400).json({ ok: false, error: errors.join(' ') });
      }

      const uploadedFiles = Object.values(req.files || {}).flat();
      const documents = verifyUploadedFiles(uploadedFiles);
      const applyMode = req.body?.applyMode === 'full' ? 'full' : 'quick';

      let dbPersisted = true;
      let dbErrorMessage = '';
      let savedApplication;

      try {
        savedApplication = await createApplication(application, documents);
      } catch (dbError) {
        dbPersisted = false;
        dbErrorMessage = dbError instanceof Error ? dbError.message : 'Database storage failed.';
        console.error('Database persistence failed during application submit, continuing with email delivery:', dbError);
        savedApplication = {
          id: crypto.randomUUID(),
          generatedCode: `VIBIT-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          ...application,
          status: 'Pending',
          timestamp: new Date().toISOString(),
          filesCount: documents.length,
          adminEmailStatus: 'not_configured',
          studentEmailStatus: 'not_configured',
          emailError: '',
        };
      }

      const emailDelivery = await sendApplicationEmailsViaGmail(
        { ...savedApplication, applyMode },
        documents,
      );

      let savedWithEmailStatus = {
        ...savedApplication,
        adminEmailStatus: emailDelivery.admin,
        studentEmailStatus: emailDelivery.student,
        emailError: emailDelivery.error || '',
      };

      if (dbPersisted) {
        try {
          const updated = await updateEmailStatuses(
            savedApplication.id,
            emailDelivery.admin,
            emailDelivery.student,
            (emailDelivery.error || '').slice(0, 1000),
          );
          if (updated) {
            savedWithEmailStatus = updated;
          }
        } catch (updateError) {
          console.error('Could not update email delivery status in database:', updateError);
        }
      }

      if (!dbPersisted && emailDelivery.admin !== 'sent' && emailDelivery.student !== 'sent') {
        return res.status(500).json({
          ok: false,
          error: emailDelivery.error || dbErrorMessage || 'The application could not be saved or emailed. Please try again or contact admissions.',
        });
      }

      return res.status(201).json({
        ok: true,
        application: {
          id: savedWithEmailStatus.id,
          email: savedWithEmailStatus.email,
          generatedCode: savedWithEmailStatus.generatedCode,
          timestamp: savedWithEmailStatus.timestamp,
          adminEmailStatus: savedWithEmailStatus.adminEmailStatus,
          studentEmailStatus: savedWithEmailStatus.studentEmailStatus,
          emailError: savedWithEmailStatus.emailError,
        },
      });
    } catch (error) {
      return next(error);
    }
  },
);

app.post('/api/contact', async (req, res) => {
  if (isRateLimited(submissionAttempts, req.ip || 'unknown', 10, 60 * 60 * 1000)) {
    return res.status(429).json({ ok: false, error: 'Too many inquiries were submitted from this connection. Please call or WhatsApp admissions.' });
  }
  const name = String(req.body?.name || '').trim().slice(0, 120);
  const email = String(req.body?.email || '').trim().toLowerCase();
  const subject = String(req.body?.subject || 'general').trim().slice(0, 120);
  const message = String(req.body?.message || '').trim().slice(0, 5000);

  if (name.length < 2 || !validEmail(email) || message.length < 3) {
    return res.status(400).json({ ok: false, error: 'Please enter your name, a valid email address, and your inquiry message.' });
  }

  const delivery = await sendContactInquiryViaGmail({ name, email, subject, message });
  return res.json({
    ok: true,
    status: delivery.status,
    adminStatus: delivery.admin,
    senderStatus: delivery.sender,
    email: delivery.email,
    error: delivery.error,
  });
});

app.post('/api/newsletter', async (req, res) => {
  if (isRateLimited(submissionAttempts, req.ip || 'unknown', 10, 60 * 60 * 1000)) {
    return res.status(429).json({ ok: false, error: 'Too many subscription requests. Please try again later.' });
  }
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!validEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }
  const delivery = await sendNewsletterConfirmationViaGmail(email);
  return res.json({
    ok: true,
    status: delivery.status,
    email: delivery.email,
    error: delivery.error,
  });
});

const saveEmailStatuses = (id, body, res) => {
  const { admin, student, error = '' } = body || {};
  if (!allowedEmailStatuses.has(admin) || !allowedEmailStatuses.has(student) || typeof error !== 'string') {
    return res.status(400).json({ ok: false, error: 'Email delivery statuses are invalid.' });
  }
  return updateEmailStatuses(id, admin, student, error.slice(0, 1000))
    .then((application) => {
      if (!application) return res.status(404).json({ ok: false, error: 'Application not found.' });
      return res.json({ ok: true, application });
    });
};

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

app.patch('/api/applications/:id/email-status', asyncRoute((req, res) => (
  saveEmailStatuses(req.params.id, req.body, res)
)));

app.get('/api/admin/applications', requireAdmin, asyncRoute(async (_req, res) => (
  res.json({ ok: true, applications: await listApplications() })
)));

app.patch('/api/admin/applications/:id', requireAdmin, asyncRoute(async (req, res) => {
  const { status, interviewDate, interviewTime } = req.body || {};
  if (!allowedStatuses.has(status)) {
    return res.status(400).json({ ok: false, error: 'Choose a valid application status.' });
  }
  if (status === 'Interview Scheduled' && (!interviewDate || !interviewTime)) {
    return res.status(400).json({ ok: false, error: 'An interview date and time are required.' });
  }
  const application = await updateApplicationStatus(req.params.id, status, interviewDate, interviewTime);
  if (!application) return res.status(404).json({ ok: false, error: 'Application not found.' });
  return res.json({ ok: true, application });
}));

app.delete('/api/admin/applications/:id', requireAdmin, asyncRoute(async (req, res) => {
  if (!await deleteApplication(req.params.id)) {
    return res.status(404).json({ ok: false, error: 'Application not found.' });
  }
  return res.json({ ok: true });
}));

app.patch('/api/admin/applications/:id/email-status', requireAdmin, asyncRoute((req, res) => (
  saveEmailStatuses(req.params.id, req.body, res)
)));

app.post('/api/admin/applications/:id/resend-emails', requireAdmin, asyncRoute(async (req, res) => {
  const application = await getApplication(req.params.id);
  if (!application) return res.status(404).json({ ok: false, error: 'Application not found.' });
  const documents = await getApplicationDocumentsWithContent(application.id);
  const emailDelivery = await sendApplicationEmailsViaGmail(application, documents);
  const updated = await updateEmailStatuses(
    application.id,
    emailDelivery.admin,
    emailDelivery.student,
    (emailDelivery.error || '').slice(0, 1000),
  );
  return res.json({ ok: true, application: updated });
}));

app.get('/api/admin/applications/:id/documents/:documentId', requireAdmin, asyncRoute(async (req, res) => {
  const document = await getApplicationDocument(req.params.id, req.params.documentId);
  if (!document) return res.status(404).json({ ok: false, error: 'Document not found.' });
  res.setHeader('Content-Type', document.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(document.fileName)}`);
  return res.send(document.content);
}));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    storage: getStorageInfo().mode,
    emailConfigured: getGmailConfig().isConfigured,
  });
});

const distDirectory = path.join(__dirname, 'dist');
const legacyRedirects = new Map([
  ['/coffee-school', '/coffee-school-nairobi'],
  ['/apply', '/admissions'],
  ['/about-us', '/about'],
  ['/news-blog', '/resources'],
  ['/contact-us', '/contact'],
]);

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/api/')) return next();

  const normalized = req.path.length > 1 && req.path.endsWith('/')
    ? req.path.replace(/\/+$/, '')
    : req.path;

  const targetRedirect = legacyRedirects.get(normalized.toLowerCase());
  const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';

  if (targetRedirect) {
    return res.redirect(301, `${targetRedirect}${query}`);
  }

  if (normalized !== req.path) {
    return res.redirect(301, `${normalized}${query}`);
  }

  return next();
});

app.use(express.static(distDirectory, { extensions: ['html'], redirect: false }));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'Not found' });
  }

  const relativePath = req.path.replace(/^\/+/, '');
  if (relativePath && !relativePath.includes('..')) {
    const candidateIndex = path.resolve(distDirectory, relativePath, 'index.html');
    if (
      candidateIndex.startsWith(distDirectory + path.sep) &&
      fs.existsSync(candidateIndex)
    ) {
      return res.sendFile(candidateIndex);
    }
  }

  const notFoundFile = path.join(distDirectory, '404.html');
  return res.status(404).sendFile(notFoundFile, (err) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.status(404).send('Page not found.');
        return;
      }
      next(err);
    }
  });
});

app.use((error, _req, res, _next) => {
  const errorMessage = typeof error?.message === 'string' ? error.message : '';
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: 'The request contains invalid JSON.' });
  }
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'The request body is too large.' });
  }
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({
      ok: false,
      error: error.code === 'LIMIT_FILE_SIZE'
        ? 'Each document must be 5 MB or smaller.'
        : 'The uploaded documents exceeded the allowed upload limits.',
    });
  }
  if (errorMessage === 'Only PDF, JPG, or PNG files are allowed.') {
    return res.status(400).json({ ok: false, error: errorMessage });
  }
  if (errorMessage.startsWith('The file "') || errorMessage.startsWith('Documents must be')) {
    return res.status(400).json({ ok: false, error: errorMessage });
  }
  console.error('Unhandled application API error:', error);
  return res.status(500).json({ ok: false, error: 'The application could not be processed. Please try again or contact admissions.' });
});

const listenOnPort = (targetPort, allowFallback) => {
  const server = app.listen(targetPort, '0.0.0.0', () => {
    console.log(`VIBIT server listening on port ${targetPort}`);
    if (!isAdminConfigured()) console.warn('Admin portal is locked until ADMIN_PASSWORD and ADMIN_SESSION_SECRET are configured.');
    if (!getGmailConfig().isConfigured) console.warn('Nodemailer Gmail SMTP is not configured yet. Set GMAIL_USER and GMAIL_APP_PASSWORD to enable automatic emails.');
  });

  server.on('error', (error) => {
    if (error?.code === 'EADDRINUSE' && allowFallback && fallbackPort !== targetPort) {
      console.warn(`Port ${targetPort} is already in use; falling back to port ${fallbackPort}.`);
      listenOnPort(fallbackPort, false);
      return;
    }
    throw error;
  });
};

if (!process.env.VERCEL) {
  listenOnPort(primaryPort, !process.env.API_PORT);
}

export default app;
