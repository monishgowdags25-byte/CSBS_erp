# Software Requirements Specification (SRS) - CSBS Portal

## 1. Abstract
The CSBS Department Management Portal is a unified full-stack web application designed for the Department of Computer Science & Business Systems at PES College of Engineering, Mandya (collaborating with Tata Consultancy Services). The system serves a dual role: it operates as the official public branding face of the department while providing a secure, role-restricted dashboard console to manage student directories, faculty credentials, syllabus versions, and bulletin board posts.

---

## 2. System Scope (Phase 1 MVP Core)
* **Auth & RBAC**: Form-based login, JWT rotation (via secure HTTP cookies), and 5 roles: Super Admin, HOD, Faculty, Student, Guest.
* **Branded Marketing Website**: Responsive public landing grids, Vision/Mission details, searchable Faculty Directories, public notices, and curriculum syllabus downloads.
* **Role-Aware Dashboard**: Counter widgets representing student/faculty ratios, and restricted console panels:
  * **Super Admin / HOD**: Can register new users, configure student profiles, update faculty qualifiers, upload syllabi, and post notices.
  * **Faculty**: Access profile sheets, view allocated teaching courses, and publish notice updates.
  * **Student**: Access academic statistics (GPA) and download active syllabus modules.
  * **Guest**: Read-only access to console features.
* **Document Archives**: PDF syllabus uploads, searchable filter matrices, and versioning.

---

## 3. Database ER Diagram (PostgreSQL Relational Layout)
The system data is structured inside Supabase PostgreSQL tables:

```
+---------------+        1:1        +------------------+
|     users     |------------------| student_profiles |
| (Credentials) |                  | (Academics/USN)  |
+---------------+                  +------------------+
        | 1:1
        |------------------+
        |                  |
        | 1:N              | 1:1    +------------------+
+---------------+          +--------| faculty_profiles |
|    notices    |                   | (Qualifications) |
| (Bulletins)   |                   +------------------+
+---------------+
        | 1:N
+---------------+
|   syllabus    |
| (Course PDFs) |
+---------------+
```

### Table Relationships
1. **users to student_profiles / faculty_profiles**: $1:0..1$. Mapped via `user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE`.
2. **users to notices / syllabus**: $1:N$. Mapped via `posted_by UUID REFERENCES users(id)` and `uploaded_by UUID REFERENCES users(id)`.
3. **semesters to student_profiles**: $1:N$. Mapped via semester number reference.

---

## 4. REST API Endpoint Reference

### Authentication Module
* **POST `/api/v1/auth/login`**: Authenticate credentials. Returns JWT Access Token (in response) and Refresh Token (HTTP-Only cookie).
* **POST `/api/v1/auth/logout`**: Clear active refresh cookies.
* **POST `/api/v1/auth/refresh`**: Rotate expired access tokens using the refresh cookie.
* **GET `/api/v1/auth/me`**: Retrieve active user and profile details.
* **POST `/api/v1/auth/register`**: (Admin/HOD only) Register a new system user.

### Student Module
* **GET `/api/v1/students`**: Retrieve student lists with USN, semester, and section search.
* **GET `/api/v1/students/:id`**: Retrieve individual student profiles.
* **POST `/api/v1/students`**: (Admin/HOD only) Create a student profile sheet.
* **PUT `/api/v1/students/:id`**: Update profile. Students can only edit address/contact fields; Admins can edit CGPA, USN, and semester.
* **DELETE `/api/v1/students/:id`**: (Admin/HOD only) Delete student records.

### Faculty Module
* **GET `/api/v1/faculty`**: Publicly search and list faculty cards.
* **GET `/api/v1/faculty/:id`**: View individual faculty cards.
* **POST `/api/v1/faculty`**: (Admin/HOD only) Create faculty profile cards.
* **PUT `/api/v1/faculty/:id`**: Edit cards (restricted to owners or Admins).
* **DELETE `/api/v1/faculty/:id`**: (Admin/HOD only) Delete cards.

### Notices Module
* **GET `/api/v1/notices`**: Retrieve notice bulletin lists, filtered automatically by the reader's role permissions.
* **POST `/api/v1/notices`**: (Admin/HOD/Faculty only) Publish new notices.
* **PUT `/api/v1/notices/:id`**: Edit notices (creators or Admins only).
* **DELETE `/api/v1/notices/:id`**: Delete notices (creators or Admins only).

### Syllabus Module
* **GET `/api/v1/syllabus`**: Search and list syllabus course entries.
* **POST `/api/v1/syllabus`**: (Admin/HOD only) Upload a syllabus entry with a PDF attachment.
* **PUT `/api/v1/syllabus/:id`**: Edit syllabus details or replace PDFs.
* **DELETE `/api/v1/syllabus/:id`**: Delete syllabus entries.

---

## 5. Non-Functional & Security Specifications
* **Bcrypt Password Encryption**: Minimum cost salt factor of 10.
* **JWT Token Lifespans**: Short-lived access tokens (15 minutes) + secure refresh tokens (7 days) with rotate interceptors.
* **Double-Guard RBAC validation**: Express middlewares independently confirm user roles before accessing PostgreSQL tables.
* **Fallback Storage Engine**: Automatically defaults to local static directory storage if Cloudinary API variables are not set.
