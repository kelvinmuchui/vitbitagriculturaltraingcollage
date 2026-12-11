import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const isServerlessEnv = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const postgresUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL;

if (isServerlessEnv && !postgresUrl) {
  throw new Error('POSTGRES_URL must be configured for persistent application storage on Vercel.');
}

const pool = postgresUrl ? new pg.Pool({ connectionString: postgresUrl, max: 5 }) : null;
const defaultDatabasePath = path.join(serverDirectory, '..', 'data', 'applications.sqlite');
const databasePath = path.resolve(process.env.DB_PATH || defaultDatabasePath);
let database = null;

if (!pool) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  database = new Database(databasePath);
  database.pragma('journal_mode = WAL');
  database.pragma('foreign_keys = ON');
  database.pragma('busy_timeout = 5000');
  database.exec(`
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
}

export { database };

const listDocuments = database?.prepare(`
  SELECT id, field_name AS fieldName, file_name AS fileName, mime_type AS mimeType, size
  FROM application_documents
  WHERE application_id = ?
  ORDER BY rowid
`);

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

const selectApplication = database?.prepare('SELECT * FROM applications WHERE id = ?');

const insertApplication = database?.transaction(({ application, documents }) => {
  const id = randomUUID();
  const generatedCode = `VIBIT-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;
  const timestamp = new Date().toISOString();

  database.prepare(`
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

  const insertDocument = database.prepare(`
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

  return toApplication(selectApplication.get(id));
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
  const generatedCode = `VIBIT-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;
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
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  return getPostgresApplication(id);
};

export const createApplication = (application, documents) => (
  pool ? createPostgresApplication(application, documents) : Promise.resolve(insertApplication({ application, documents }))
);

export const getApplication = (id) => (
  pool ? getPostgresApplication(id) : Promise.resolve(toApplication(selectApplication.get(id), listDocuments.all(id)))
);

export const listApplications = () => {
  if (pool) {
    return Promise.all([
      pool.query('SELECT * FROM applications ORDER BY timestamp DESC'),
      pool.query(`
        SELECT application_id AS "applicationId", id, field_name AS "fieldName",
          file_name AS "fileName", mime_type AS "mimeType", size
        FROM application_documents
        ORDER BY id
      `),
    ]).then(([applicationResult, documentResult]) => {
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
    });
  }

  const rows = database.prepare('SELECT * FROM applications ORDER BY timestamp DESC').all();
  const documentsByApplication = new Map();
  database.prepare(`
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
  return Promise.resolve(rows.map((row) => (
    toApplication(row, documentsByApplication.get(row.id) || [])
  )));
};

export const updateApplicationStatus = (id, status, interviewDate, interviewTime) => {
  if (pool) {
    return pool.query(`
      UPDATE applications SET status = $1, interview_date = $2, interview_time = $3
      WHERE id = $4 RETURNING *
    `, [status, interviewDate || null, interviewTime || null, id])
      .then(async ({ rows }) => rows[0] ? getPostgresApplication(id) : null);
  }
  const result = database.prepare(`
    UPDATE applications SET status = ?, interview_date = ?, interview_time = ?
    WHERE id = ?
  `).run(status, interviewDate || null, interviewTime || null, id);

  if (!result.changes) return null;
  return toApplication(selectApplication.get(id), listDocuments.all(id));
};

export const updateEmailStatuses = (id, adminStatus, studentStatus, error) => {
  if (pool) {
    return pool.query(`
      UPDATE applications
      SET admin_email_status = $1, student_email_status = $2, email_error = $3
      WHERE id = $4 RETURNING id
    `, [adminStatus, studentStatus, error || null, id])
      .then(({ rows }) => rows[0] ? getPostgresApplication(id) : null);
  }
  database.prepare(`
    UPDATE applications
    SET admin_email_status = ?, student_email_status = ?, email_error = ?
    WHERE id = ?
  `).run(adminStatus, studentStatus, error || null, id);
  return getApplication(id);
};

export const getApplicationDocumentsWithContent = (id) => {
  if (pool) {
    return pool.query(`
      SELECT id, field_name AS "fieldName", file_name AS "fileName",
        mime_type AS "mimeType", size, content
      FROM application_documents
      WHERE application_id = $1
      ORDER BY id
    `, [id]).then(({ rows }) => rows);
  }
  return Promise.resolve(database.prepare(`
  SELECT id, field_name AS fieldName, file_name AS fileName, mime_type AS mimeType, size, content
  FROM application_documents
  WHERE application_id = ?
  ORDER BY rowid
`).all(id));
};

export const getApplicationDocument = (id, documentId) => {
  if (pool) {
    return pool.query(`
      SELECT file_name AS "fileName", mime_type AS "mimeType", content
      FROM application_documents
      WHERE application_id = $1 AND id = $2
    `, [id, documentId]).then(({ rows }) => rows[0] || null);
  }
  return Promise.resolve(database.prepare(`
  SELECT file_name AS fileName, mime_type AS mimeType, content
  FROM application_documents
  WHERE application_id = ? AND id = ?
`).get(id, documentId) || null);
};

export const deleteApplication = (id) => (
  pool
    ? pool.query('DELETE FROM applications WHERE id = $1', [id]).then(({ rowCount }) => rowCount > 0)
    : Promise.resolve(database.prepare('DELETE FROM applications WHERE id = ?').run(id).changes > 0)
);

if (pool) {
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
}
