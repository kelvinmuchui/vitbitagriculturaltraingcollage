import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const isServerlessEnv = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const postgresUrl = (process.env.POSTGRES_URL || process.env.DATABASE_URL || '').trim();

const createPostgresPool = (connectionString) => {
  const isLocal = /@(localhost|127\.0\.0\.1)(:|\/|$)/i.test(connectionString);
  const disablesSsl = /[?&]sslmode=disable/i.test(connectionString);
  const strictVerify = /[?&]sslmode=(verify-ca|verify-full)/i.test(connectionString);

  return new pg.Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 6000,
    idleTimeoutMillis: 10000,
    ...(!isLocal && !disablesSsl && !strictVerify ? { ssl: { rejectUnauthorized: false } } : {}),
  });
};

const pool = postgresUrl ? createPostgresPool(postgresUrl) : null;
const defaultDatabasePath = isServerlessEnv
  ? path.join(os.tmpdir(), 'vibit-applications.sqlite')
  : path.join(serverDirectory, '..', 'data', 'applications.sqlite');
const databasePath = path.resolve(process.env.DB_PATH || defaultDatabasePath);

const memoryApplications = new Map();
const memoryDocuments = new Map();

let storageMode = pool ? 'postgres' : 'uninitialized';
let sqliteDatabase = null;
let initPromise = null;

const createAdmissionCode = () =>
  `VIBIT-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;

const toApplication = (row, documentsUploaded = []) => row ? ({
  id: row.id,
  generatedCode: row.generated_code ?? row.generatedCode,
  fullName: row.full_name ?? row.fullName,
  email: row.email,
  phone: row.phone,
  nationalId: row.national_id ?? row.nationalId,
  dateOfBirth: row.date_of_birth ?? row.dateOfBirth,
  address: row.address,
  parentName: row.parent_name ?? row.parentName,
  parentPhone: row.parent_phone ?? row.parentPhone,
  parentRelationship: row.parent_relationship ?? row.parentRelationship,
  courseId: row.course_id ?? row.courseId,
  courseName: row.course_name ?? row.courseName,
  priorExperience: row.prior_experience ?? row.priorExperience,
  academicGrade: row.academic_grade ?? row.academicGrade,
  motivation: row.motivation,
  status: row.status,
  timestamp: row.timestamp,
  filesCount: row.files_count ?? row.filesCount,
  interviewDate: row.interview_date || row.interviewDate || undefined,
  interviewTime: row.interview_time || row.interviewTime || undefined,
  adminEmailStatus: row.admin_email_status ?? row.adminEmailStatus,
  studentEmailStatus: row.student_email_status ?? row.studentEmailStatus,
  emailError: row.email_error || row.emailError || '',
  documentsUploaded,
}) : null;

const initPostgresSchema = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      generated_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      national_id TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      address TEXT NOT NULL,
      parent_name TEXT NOT NULL,
      parent_phone TEXT NOT NULL,
      parent_relationship TEXT NOT NULL,
      course_id TEXT NOT NULL,
      course_name TEXT NOT NULL,
      prior_experience TEXT NOT NULL,
      academic_grade TEXT NOT NULL,
      motivation TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      timestamp TEXT NOT NULL,
      files_count INTEGER NOT NULL DEFAULT 0,
      interview_date TEXT,
      interview_time TEXT,
      admin_email_status TEXT NOT NULL DEFAULT 'not_configured',
      student_email_status TEXT NOT NULL DEFAULT 'not_configured',
      email_error TEXT
    );
    CREATE INDEX IF NOT EXISTS applications_timestamp_idx ON applications(timestamp DESC);
    CREATE INDEX IF NOT EXISTS applications_status_idx ON applications(status);
    CREATE TABLE IF NOT EXISTS application_documents (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      field_name TEXT NOT NULL,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      content BYTEA NOT NULL
    );
  `);
  storageMode = 'postgres';
};

const initSqliteDatabase = async () => {
  try {
    const { default: Database } = await import('better-sqlite3');
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    const db = new Database(databasePath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    db.pragma('busy_timeout = 5000');
    db.exec(`
      CREATE TABLE IF NOT EXISTS applications (
        id TEXT PRIMARY KEY,
        generated_code TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        national_id TEXT NOT NULL,
        date_of_birth TEXT NOT NULL,
        address TEXT NOT NULL,
        parent_name TEXT NOT NULL,
        parent_phone TEXT NOT NULL,
        parent_relationship TEXT NOT NULL,
        course_id TEXT NOT NULL,
        course_name TEXT NOT NULL,
        prior_experience TEXT NOT NULL,
        academic_grade TEXT NOT NULL,
        motivation TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        timestamp TEXT NOT NULL,
        files_count INTEGER NOT NULL DEFAULT 0,
        interview_date TEXT,
        interview_time TEXT,
        admin_email_status TEXT NOT NULL DEFAULT 'not_configured',
        student_email_status TEXT NOT NULL DEFAULT 'not_configured',
        email_error TEXT
      );
      CREATE INDEX IF NOT EXISTS applications_timestamp_idx ON applications(timestamp DESC);
      CREATE INDEX IF NOT EXISTS applications_status_idx ON applications(status);
      CREATE TABLE IF NOT EXISTS application_documents (
        id TEXT PRIMARY KEY,
        application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
        field_name TEXT NOT NULL,
        file_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size INTEGER NOT NULL,
        content BLOB NOT NULL
      );
    `);
    sqliteDatabase = db;
    storageMode = 'sqlite';
  } catch (error) {
    if (!isServerlessEnv) {
      throw error;
    }
    console.warn(
      'SQLite unavailable in serverless environment without POSTGRES_URL; falling back to ephemeral memory storage:',
      error instanceof Error ? error.message : error,
    );
    sqliteDatabase = null;
    storageMode = 'memory';
  }
};

const ensureInitialized = async () => {
  if (storageMode === 'sqlite' && sqliteDatabase) return 'sqlite';
  if (storageMode === 'memory') return 'memory';
  if (!initPromise) {
    initPromise = (pool ? initPostgresSchema() : initSqliteDatabase())
      .catch((error) => {
        initPromise = null;
        throw error;
      });
  }
  await initPromise;
  return storageMode;
};

export const getStorageInfo = () => ({
  mode: pool ? 'postgres' : (storageMode === 'uninitialized' ? (isServerlessEnv ? 'sqlite-tmp-or-memory' : 'sqlite') : storageMode),
  persistent: Boolean(pool || !isServerlessEnv),
});

const getPostgresApplication = async (id) => {
  const { rows } = await pool.query('SELECT * FROM applications WHERE id = $1', [id]);
  if (!rows[0]) return null;
  const documents = await pool.query(`
    SELECT id, field_name AS "fieldName", file_name AS "fileName",
      mime_type AS "mimeType", size
    FROM application_documents
    WHERE application_id = $1
    ORDER BY id
  `, [id]);
  return toApplication(rows[0], documents.rows);
};

const createPostgresApplication = async (application, documents) => {
  const client = await pool.connect();
  const id = randomUUID();
  const generatedCode = createAdmissionCode();
  const timestamp = new Date().toISOString();
  try {
    await client.query('BEGIN');
    await client.query(`
      INSERT INTO applications (
        id, generated_code, full_name, email, phone, national_id, date_of_birth,
        address, parent_name, parent_phone, parent_relationship, course_id,
        course_name, prior_experience, academic_grade, motivation, status,
        timestamp, files_count
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, 'Pending', $17, $18
      )
    `, [
      id, generatedCode, application.fullName, application.email, application.phone,
      application.nationalId, application.dateOfBirth, application.address,
      application.parentName, application.parentPhone, application.parentRelationship,
      application.courseId, application.courseName, application.priorExperience,
      application.academicGrade, application.motivation, timestamp, documents.length,
    ]);

    for (const document of documents) {
      await client.query(`
        INSERT INTO application_documents (
          id, application_id, field_name, file_name, mime_type, size, content
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        randomUUID(), id, document.fieldName, document.originalname,
        document.mimetype, document.size, document.buffer,
      ]);
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
  return getPostgresApplication(id);
};

const sqliteListDocuments = (id) => sqliteDatabase.prepare(`
  SELECT id, field_name AS fieldName, file_name AS fileName, mime_type AS mimeType, size
  FROM application_documents
  WHERE application_id = ?
  ORDER BY rowid
`).all(id);

const sqliteGetRow = (id) => sqliteDatabase.prepare('SELECT * FROM applications WHERE id = ?').get(id);

const createSqliteApplication = (application, documents) => {
  const tx = sqliteDatabase.transaction(() => {
    const id = randomUUID();
    const generatedCode = createAdmissionCode();
    const timestamp = new Date().toISOString();

    sqliteDatabase.prepare(`
      INSERT INTO applications (
        id, generated_code, full_name, email, phone, national_id, date_of_birth,
        address, parent_name, parent_phone, parent_relationship, course_id,
        course_name, prior_experience, academic_grade, motivation, status,
        timestamp, files_count
      ) VALUES (
        @id, @generatedCode, @fullName, @email, @phone, @nationalId, @dateOfBirth,
        @address, @parentName, @parentPhone, @parentRelationship, @courseId,
        @courseName, @priorExperience, @academicGrade, @motivation, 'Pending',
        @timestamp, @filesCount
      )
    `).run({
      id,
      generatedCode,
      timestamp,
      filesCount: documents.length,
      ...application,
    });

    const insertDocument = sqliteDatabase.prepare(`
      INSERT INTO application_documents (
        id, application_id, field_name, file_name, mime_type, size, content
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    documents.forEach((document) => {
      insertDocument.run(
        randomUUID(),
        id,
        document.fieldName,
        document.originalname,
        document.mimetype,
        document.size,
        document.buffer,
      );
    });

    return toApplication(sqliteGetRow(id), sqliteListDocuments(id));
  });

  return tx();
};

const createMemoryApplication = (application, documents) => {
  const id = randomUUID();
  const generatedCode = createAdmissionCode();
  const timestamp = new Date().toISOString();
  const storedDocs = documents.map((document) => ({
    id: randomUUID(),
    applicationId: id,
    fieldName: document.fieldName,
    fileName: document.originalname,
    mimeType: document.mimetype,
    size: document.size,
    content: document.buffer,
  }));
  memoryDocuments.set(id, storedDocs);
  const record = toApplication({
    id,
    generatedCode,
    ...application,
    status: 'Pending',
    timestamp,
    filesCount: documents.length,
    adminEmailStatus: 'not_configured',
    studentEmailStatus: 'not_configured',
    emailError: '',
  }, storedDocs.map(({ content: _content, applicationId: _appId, ...meta }) => meta));
  memoryApplications.set(id, record);
  return record;
};

export const createApplication = async (application, documents = []) => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') return createPostgresApplication(application, documents);
  if (mode === 'sqlite') return createSqliteApplication(application, documents);
  return createMemoryApplication(application, documents);
};

export const getApplication = async (id) => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') return getPostgresApplication(id);
  if (mode === 'sqlite') return toApplication(sqliteGetRow(id), sqliteListDocuments(id));
  return memoryApplications.get(id) || null;
};

export const listApplications = async () => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') {
    const [applicationResult, documentResult] = await Promise.all([
      pool.query('SELECT * FROM applications ORDER BY timestamp DESC'),
      pool.query(`
        SELECT application_id AS "applicationId", id, field_name AS "fieldName",
          file_name AS "fileName", mime_type AS "mimeType", size
        FROM application_documents
        ORDER BY id
      `),
    ]);
    const documentsByApplication = new Map();
    documentResult.rows.forEach((document) => {
      const applicationDocuments = documentsByApplication.get(document.applicationId) || [];
      applicationDocuments.push({
        id: document.id,
        fieldName: document.fieldName,
        fileName: document.fileName,
        mimeType: document.mimeType,
        size: document.size,
      });
      documentsByApplication.set(document.applicationId, applicationDocuments);
    });
    return applicationResult.rows.map((row) => (
      toApplication(row, documentsByApplication.get(row.id) || [])
    ));
  }

  if (mode === 'sqlite') {
    const rows = sqliteDatabase.prepare('SELECT * FROM applications ORDER BY timestamp DESC').all();
    const documentsByApplication = new Map();
    sqliteDatabase.prepare(`
      SELECT application_id AS applicationId, id, field_name AS fieldName,
        file_name AS fileName, mime_type AS mimeType, size
      FROM application_documents
      ORDER BY rowid
    `).all().forEach((document) => {
      const applicationDocuments = documentsByApplication.get(document.applicationId) || [];
      applicationDocuments.push({
        id: document.id,
        fieldName: document.fieldName,
        fileName: document.fileName,
        mimeType: document.mimeType,
        size: document.size,
      });
      documentsByApplication.set(document.applicationId, applicationDocuments);
    });
    return rows.map((row) => (
      toApplication(row, documentsByApplication.get(row.id) || [])
    ));
  }

  return Array.from(memoryApplications.values())
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
};

export const updateApplicationStatus = async (id, status, interviewDate, interviewTime) => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') {
    const { rows } = await pool.query(`
      UPDATE applications SET status = $1, interview_date = $2, interview_time = $3
      WHERE id = $4 RETURNING *
    `, [status, interviewDate || null, interviewTime || null, id]);
    return rows[0] ? getPostgresApplication(id) : null;
  }

  if (mode === 'sqlite') {
    const result = sqliteDatabase.prepare(`
      UPDATE applications SET status = ?, interview_date = ?, interview_time = ?
      WHERE id = ?
    `).run(status, interviewDate || null, interviewTime || null, id);
    if (!result.changes) return null;
    return toApplication(sqliteGetRow(id), sqliteListDocuments(id));
  }

  const existing = memoryApplications.get(id);
  if (!existing) return null;
  const updated = {
    ...existing,
    status,
    interviewDate: interviewDate || undefined,
    interviewTime: interviewTime || undefined,
  };
  memoryApplications.set(id, updated);
  return updated;
};

export const updateEmailStatuses = async (id, adminStatus, studentStatus, error) => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') {
    const { rows } = await pool.query(`
      UPDATE applications
      SET admin_email_status = $1, student_email_status = $2, email_error = $3
      WHERE id = $4 RETURNING id
    `, [adminStatus, studentStatus, error || null, id]);
    return rows[0] ? getPostgresApplication(id) : null;
  }

  if (mode === 'sqlite') {
    sqliteDatabase.prepare(`
      UPDATE applications
      SET admin_email_status = ?, student_email_status = ?, email_error = ?
      WHERE id = ?
    `).run(adminStatus, studentStatus, error || null, id);
    return toApplication(sqliteGetRow(id), sqliteListDocuments(id));
  }

  const existing = memoryApplications.get(id);
  if (!existing) return null;
  const updated = {
    ...existing,
    adminEmailStatus: adminStatus,
    studentEmailStatus: studentStatus,
    emailError: error || '',
  };
  memoryApplications.set(id, updated);
  return updated;
};

export const getApplicationDocumentsWithContent = async (id) => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') {
    const { rows } = await pool.query(`
      SELECT id, field_name AS "fieldName", file_name AS "fileName",
        mime_type AS "mimeType", size, content
      FROM application_documents
      WHERE application_id = $1
      ORDER BY id
    `, [id]);
    return rows;
  }

  if (mode === 'sqlite') {
    return sqliteDatabase.prepare(`
      SELECT id, field_name AS fieldName, file_name AS fileName, mime_type AS mimeType, size, content
      FROM application_documents
      WHERE application_id = ?
      ORDER BY rowid
    `).all(id);
  }

  return memoryDocuments.get(id) || [];
};

export const getApplicationDocument = async (id, documentId) => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') {
    const { rows } = await pool.query(`
      SELECT file_name AS "fileName", mime_type AS "mimeType", content
      FROM application_documents
      WHERE application_id = $1 AND id = $2
    `, [id, documentId]);
    return rows[0] || null;
  }

  if (mode === 'sqlite') {
    return sqliteDatabase.prepare(`
      SELECT file_name AS fileName, mime_type AS mimeType, content
      FROM application_documents
      WHERE application_id = ? AND id = ?
    `).get(id, documentId) || null;
  }

  const docs = memoryDocuments.get(id) || [];
  return docs.find((doc) => doc.id === documentId) || null;
};

export const deleteApplication = async (id) => {
  const mode = await ensureInitialized();
  if (mode === 'postgres') {
    const { rowCount } = await pool.query('DELETE FROM applications WHERE id = $1', [id]);
    return rowCount > 0;
  }
  if (mode === 'sqlite') {
    return sqliteDatabase.prepare('DELETE FROM applications WHERE id = ?').run(id).changes > 0;
  }
  memoryDocuments.delete(id);
  return memoryApplications.delete(id);
};
