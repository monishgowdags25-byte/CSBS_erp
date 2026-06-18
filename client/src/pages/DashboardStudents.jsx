import React, { useEffect, useState } from 'react';
import api from '../services/api';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const DashboardStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [profileId, setProfileId] = useState('');
  // User credentials (for new students)
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Student Profile specific fields
  const [studentId, setStudentId] = useState(''); // USN
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [semester, setSemester] = useState('1');
  const [section, setSection] = useState('A');
  const [rollNo, setRollNo] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [parentContact, setParentContact] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');
  const [cgpa, setCgpa] = useState('0');

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [semFilter, setSemFilter] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (semFilter) params.append('semester', semFilter);
      
      const response = await api.get(`/students?${params.toString()}`);
      if (response.data.success) {
        setStudents(response.data.data);
      }
    } catch (err) {
      console.error('Failed to load students', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, semFilter]);

  const openCreateForm = () => {
    setProfileId('');
    setUsername('');
    setEmail('');
    setPassword('');
    setStudentId('');
    setFirstName('');
    setLastName('');
    setSemester('1');
    setSection('A');
    setRollNo('');
    setContactNo('');
    setParentContact('');
    setDob('');
    setAddress('');
    setCgpa('0');
    setError('');
    setIsEditing(false);
    setFormOpen(true);
  };

  const openEditForm = (student) => {
    setProfileId(student._id);
    setStudentId(student.studentId);
    setFirstName(student.firstName);
    setLastName(student.lastName);
    setSemester(student.semester.toString());
    setSection(student.section);
    setRollNo(student.rollNo || '');
    setContactNo(student.contactNo || '');
    setParentContact(student.parentContact || '');
    setDob(student.dob ? student.dob.split('T')[0] : '');
    setAddress(student.address || '');
    setCgpa(student.academicDetails?.cgpa?.toString() || '0');
    setError('');
    setIsEditing(true);
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student profile?')) return;
    try {
      const res = await api.delete(`/students/${id}`);
      if (res.data.success) {
        fetchStudents();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isEditing) {
        // Edit flow
        const payload = {
          studentId,
          firstName,
          lastName,
          semester: Number(semester),
          section,
          rollNo: Number(rollNo),
          contactNo,
          parentContact,
          dob,
          address,
          academicDetails: {
            tenthPercentage: 0,
            twelfthPercentage: 0,
            cgpa: Number(cgpa)
          }
        };
        const res = await api.put(`/students/${profileId}`, payload);
        if (res.data.success) {
          setFormOpen(false);
          fetchStudents();
        }
      } else {
        // Create user first
        const userRes = await api.post('/auth/register', {
          username,
          email,
          password,
          role: 'Student'
        });

        const newUserId = userRes.data.user._id;

        // Create student profile
        const profilePayload = {
          userId: newUserId,
          studentId,
          firstName,
          lastName,
          semester: Number(semester),
          section,
          rollNo: Number(rollNo),
          contactNo,
          parentContact,
          dob,
          address,
          academicDetails: {
            tenthPercentage: 0,
            twelfthPercentage: 0,
            cgpa: Number(cgpa)
          }
        };

        const profileRes = await api.post('/students', profilePayload);
        if (profileRes.data.success) {
          setFormOpen(false);
          fetchStudents();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save student record.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-800">Student Directory Console</h2>
          <p className="text-xs text-slate-500">Configure academic records, semesters, and credentials for CSBS students.</p>
        </div>
        <button
          onClick={openCreateForm}
          className="bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow flex items-center gap-1"
        >
          <AddIcon className="w-4 h-4" /> Add Student
        </button>
      </div>

      {/* Search Bar & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="w-full sm:w-80 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <SearchIcon className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search USN, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
          />
        </div>

        <select
          value={semFilter}
          onChange={(e) => setSemFilter(e.target.value)}
          className="w-full sm:w-44 px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
        >
          <option value="">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
            <option key={num} value={num}>Semester {num}</option>
          ))}
        </select>
      </div>

      {/* Form Card Overlay Modal */}
      {formOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Modify Student Record' : 'Add New Student'}
          </h3>
          {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* User credentials (only during creation) */}
            {!isEditing && (
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">System Credentials</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">Login Username</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="eg. monish_k"
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">Login Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="eg. student@pesce.ac.in"
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">Account Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="eg. Student@123"
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Profile fields */}
            <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl space-y-4">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">Profile & Academics</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">USN / ID</label>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="eg. 4PS23CB001"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">First Name</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Last Name</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>Semester {n}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Section</label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Roll Number</label>
                  <input
                    type="number"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="eg. 21"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    placeholder="eg. 8.9"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Contact Number</label>
                  <input
                    type="text"
                    value={contactNo}
                    onChange={(e) => setContactNo(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Parent Contact</label>
                  <input
                    type="text"
                    value={parentContact}
                    onChange={(e) => setParentContact(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500">Home Address</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow"
              >
                {isEditing ? 'Save Details' : 'Register Student'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Directory Grid Table */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white border border-slate-200 rounded-2xl">
          No students found matching query.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left">USN / ID</th>
                  <th scope="col" className="px-6 py-4 text-left">Student Name</th>
                  <th scope="col" className="px-6 py-4 text-left">Sem / Sec</th>
                  <th scope="col" className="px-6 py-4 text-left">Contact Info</th>
                  <th scope="col" className="px-6 py-4 text-left">CGPA</th>
                  <th scope="col" className="relative px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 whitespace-nowrap font-mono font-bold text-slate-900 uppercase">
                      {student.studentId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-800">
                      {student.firstName} {student.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      Sem {student.semester} — Sec {student.section}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 text-xs space-y-0.5">
                      <div>Ph: {student.contactNo || 'N/A'}</div>
                      <div>Pnt: {student.parentContact || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-primary-600">
                      {student.academicDetails?.cgpa || '0.00'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                      <button
                        onClick={() => openEditForm(student)}
                        className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 bg-primary-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        <EditIcon className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(student._id)}
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 bg-red-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        <DeleteIcon className="w-3.5 h-3.5" /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardStudents;
