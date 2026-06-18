const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { pool, initDB, query } = require('../config/db');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const seedData = async () => {
  try {
    console.log('Seeding PostgreSQL Supabase database...');
    
    // 1. Initialize tables if not exist
    await initDB();

    // 2. Clear old data in reverse dependency order (foreign keys check)
    console.log('Clearing old records...');
    await query('DELETE FROM student_profiles');
    await query('DELETE FROM faculty_profiles');
    await query('DELETE FROM notices');
    await query('DELETE FROM syllabus');
    await query('DELETE FROM users');
    await query('DELETE FROM semesters');

    // 3. Create local mock syllabus PDF file
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const mockPdfPath = path.join(uploadDir, 'sample-syllabus.pdf');
    fs.writeFileSync(mockPdfPath, 'PESCE CSBS Syllabus PDF Mock Content. Ready for download.');
    console.log('Created local mock syllabus file: /uploads/sample-syllabus.pdf');

    // 4. Seed Semesters
    console.log('Seeding semesters...');
    await query(`
      INSERT INTO semesters (number, academic_year, is_active) VALUES 
      (1, '2025-2026', true),
      (2, '2025-2026', false),
      (3, '2025-2026', true),
      (4, '2025-2026', false),
      (5, '2025-2026', true),
      (6, '2025-2026', false),
      (7, '2025-2026', true),
      (8, '2025-2026', false)
    `);

    // 5. Seed Users
    console.log('Seeding users...');
    const salt = await bcrypt.genSalt(10);
    const passAdmin = await bcrypt.hash('Admin@123', salt);
    const passHod = await bcrypt.hash('HOD@123', salt);
    const passFaculty = await bcrypt.hash('Faculty@123', salt);
    const passStudent = await bcrypt.hash('Student@123', salt);

    // Super Admin User
    const adminRes = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['admin', 'admin@pesce.ac.in', passAdmin, 'Super Admin']
    );
    const adminId = adminRes.rows[0].id;

    // HOD User
    const hodRes = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['geethanjali_tm', 'geethanjali@pesce.ac.in', passHod, 'HOD']
    );
    const hodId = hodRes.rows[0].id;

    // Faculty Users
    const fGirishaRes = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['r_girisha', 'girisha@pesce.ac.in', passFaculty, 'Faculty']
    );
    const fGirishaId = fGirishaRes.rows[0].id;

    const fPuttaswamyRes = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['puttaswamy_bs', 'puttaswamy@pesce.ac.in', passFaculty, 'Faculty']
    );
    const fPuttaswamyId = fPuttaswamyRes.rows[0].id;

    const fShilpaRes = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['shilpa_s', 'shilpa@pesce.ac.in', passFaculty, 'Faculty']
    );
    const fShilpaId = fShilpaRes.rows[0].id;

    const fSwathyRes = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['swathy_denesh', 'swathy@pesce.ac.in', passFaculty, 'Faculty']
    );
    const fSwathyId = fSwathyRes.rows[0].id;

    // Student User
    const studentRes = await query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['monish_kumar', 'student@pesce.ac.in', passStudent, 'Student']
    );
    const studentUserId = studentRes.rows[0].id;

    // 6. Seed Faculty Profiles
    console.log('Seeding faculty profiles...');
    await query(
      `INSERT INTO faculty_profiles 
       (user_id, faculty_id, first_name, last_name, designation, qualifications, specialization, joining_date, subjects_allocated) 
       VALUES 
       ($1, 'F001', 'Dr. T. M.', 'Geethanjali', 'Associate Professor and Head', ARRAY['M.Tech', 'Ph.D.'], ARRAY['Database Management Systems', 'CSBS Foundations'], '2010-06-15', ARRAY['Database Management Systems']),
       ($2, 'F002', 'Dr. R.', 'Girisha', 'Professor', ARRAY['Ph.D.'], ARRAY['Computer Vision', 'AI/ML'], '2008-08-20', ARRAY['Computer Vision', 'Artificial Intelligence']),
       ($3, 'F003', 'Prof.', 'Puttaswamy B S', 'Assistant Professor', ARRAY['M.Tech'], ARRAY['Machine Learning', 'IoT'], '2015-07-10', ARRAY['Machine Learning']),
       ($4, 'F004', 'Prof.', 'Shilpa S', 'Assistant Professor', ARRAY['M.Tech'], ARRAY['Cloud Security', 'AI'], '2018-01-22', ARRAY['Cloud Security']),
       ($5, 'F005', 'Prof.', 'Swathy Denesh', 'Assistant Professor', ARRAY['M.Tech'], ARRAY['AI', 'OS', 'Full Stack Development'], '2021-09-01', ARRAY['Full Stack Development'])`,
      [hodId, fGirishaId, fPuttaswamyId, fShilpaId, fSwathyId]
    );

    // 7. Seed Student Profile
    console.log('Seeding student profile...');
    await query(
      `INSERT INTO student_profiles 
       (user_id, student_id, first_name, last_name, semester, section, roll_no, contact_no, parent_contact, dob, address, cgpa) 
       VALUES 
       ($1, '4PS23CB001', 'Monish', 'Kumar', 3, 'A', 21, '9876543210', '9876543211', '2004-04-12', 'Mandya Town, Karnataka', 8.90)`,
      [studentUserId]
    );

    // 8. Seed Notices
    console.log('Seeding notices...');
    await query(
      `INSERT INTO notices (title, content, type, posted_by, target_audience, attachments, is_pinned) VALUES 
       ('Academic Notice: B.E. CSBS Launched', 'PES College of Engineering is proud to introduce the B.E. in Computer Science & Business Systems (CSBS) program in collaboration with Tata Consultancy Services (TCS), beginning academic year 2023-24. We welcome our founding batches.', 'General', $1, ARRAY['Guest', 'Student', 'Faculty'], '{}', true),
       ('Placement Notice: TCS Campus Mentorship Registrations', 'टाटा कंसल्टेंसी सर्विसेज (TCS) invites registrations for the technical mentorship program. Student profiles will be matched with industry leads. Enroll before June 30.', 'Placement', $2, ARRAY['Student'], '{}', false),
       ('HOD Memo: Internal Test 1 Dates', 'The first internal tests for 3rd, 5th, and 7th-semester classes will commence from July 5, 2026. View the portal dashboard for subject mappings.', 'Academic', $1, ARRAY['Student', 'Faculty'], '{}', false)`,
      [hodId, adminId]
    );

    // 9. Seed Syllabus
    console.log('Seeding syllabus...');
    await query(
      `INSERT INTO syllabus (subject_code, subject_name, semester, track, syllabus_pdf_url, version, uploaded_by) VALUES 
       ('23CB31', 'Data Structures and Algorithms', 3, 'Technical Computing Track', '/uploads/sample-syllabus.pdf', '1.0.0', $1),
       ('23CB32', 'Financial & Project Management', 3, 'Business Systems Track', '/uploads/sample-syllabus.pdf', '1.0.0', $1),
       ('23CB51', 'Software Engineering & Enterprise Systems', 5, 'Technical Computing Track', '/uploads/sample-syllabus.pdf', '1.0.0', $1),
       ('23CB52', 'Design Thinking & Operations Research', 5, 'Business Systems Track', '/uploads/sample-syllabus.pdf', '1.0.0', $1)`,
      [hodId]
    );

    console.log('PostgreSQL Supabase database seeded successfully!');
    pool.end();
  } catch (error) {
    console.error('Seeding failed:', error);
    pool.end();
    process.exit(1);
  }
};

seedData();
