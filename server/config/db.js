const { Pool } = require('pg');

const databaseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/postgres';

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes('supabase.co') ? { rejectUnauthorized: false } : false
});

const initDB = async () => {
  // Bypassing DB initializations during test runs
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const client = await pool.connect();
  try {
    console.log('Verifying PostgreSQL database tables...');

    // 1. Create Semesters
    await client.query(`
      CREATE TABLE IF NOT EXISTS semesters (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        number INT NOT NULL,
        academic_year VARCHAR(50) NOT NULL,
        is_active BOOLEAN DEFAULT false,
        CONSTRAINT unique_semester_year UNIQUE(number, academic_year)
      );
    `);

    // 2. Create Users
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'Guest',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Create Student Profiles
    await client.query(`
      CREATE TABLE IF NOT EXISTS student_profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        student_id VARCHAR(50) UNIQUE NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        semester INT DEFAULT 1,
        section VARCHAR(10) DEFAULT 'A',
        roll_no INT,
        contact_no VARCHAR(20),
        parent_contact VARCHAR(20),
        dob DATE,
        address TEXT,
        tenth_percentage NUMERIC(5,2) DEFAULT 0,
        twelfth_percentage NUMERIC(5,2) DEFAULT 0,
        cgpa NUMERIC(4,2) DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. Create Faculty Profiles
    await client.query(`
      CREATE TABLE IF NOT EXISTS faculty_profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        faculty_id VARCHAR(50) UNIQUE NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        designation VARCHAR(150) NOT NULL,
        qualifications TEXT[] DEFAULT '{}',
        specialization TEXT[] DEFAULT '{}',
        joining_date DATE,
        subjects_allocated TEXT[] DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 5. Create Notices
    await client.query(`
      CREATE TABLE IF NOT EXISTS notices (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        type VARCHAR(50) DEFAULT 'General',
        posted_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        target_audience TEXT[] DEFAULT '{"Student"}',
        attachments TEXT[] DEFAULT '{}',
        is_pinned BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 6. Create Syllabus
    await client.query(`
      CREATE TABLE IF NOT EXISTS syllabus (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        subject_code VARCHAR(50) UNIQUE NOT NULL,
        subject_name VARCHAR(255) NOT NULL,
        semester INT NOT NULL,
        track VARCHAR(150) NOT NULL,
        syllabus_pdf_url TEXT NOT NULL,
        version VARCHAR(30) DEFAULT '1.0.0',
        uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Supabase PostgreSQL database tables verified/created successfully.');
  } catch (error) {
    console.error('Failed to initialize database tables:', error.message);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  initDB,
  query: (text, params) => pool.query(text, params)
};
