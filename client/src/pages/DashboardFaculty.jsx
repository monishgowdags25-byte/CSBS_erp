import React, { useEffect, useState } from 'react';
import api from '../services/api';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const DashboardFaculty = () => {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [profileId, setProfileId] = useState('');
  // User Credentials
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Faculty');

  // Faculty Profile fields
  const [facultyId, setFacultyId] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [designation, setDesignation] = useState('Assistant Professor');
  const [qualifications, setQualifications] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [subjectsAllocated, setSubjectsAllocated] = useState('');
  const [joiningDate, setJoiningDate] = useState('');

  const [search, setSearch] = useState('');

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/faculty?search=${search}`);
      if (response.data.success) {
        setFaculty(response.data.data);
      }
    } catch (err) {
      console.error('Failed to load faculty in console', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, [search]);

  const openCreateForm = () => {
    setProfileId('');
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('Faculty');
    setFacultyId('');
    setFirstName('');
    setLastName('');
    setDesignation('Assistant Professor');
    setQualifications('');
    setSpecialization('');
    setSubjectsAllocated('');
    setJoiningDate('');
    setError('');
    setIsEditing(false);
    setFormOpen(true);
  };

  const openEditForm = (member) => {
    setProfileId(member._id);
    setFacultyId(member.facultyId);
    setFirstName(member.firstName);
    setLastName(member.lastName);
    setDesignation(member.designation);
    setQualifications(member.qualifications?.join(', ') || '');
    setSpecialization(member.specialization?.join(', ') || '');
    setSubjectsAllocated(member.subjectsAllocated?.join(', ') || '');
    setJoiningDate(member.joiningDate ? member.joiningDate.split('T')[0] : '');
    setError('');
    setIsEditing(true);
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this faculty profile?')) return;
    try {
      const res = await api.delete(`/faculty/${id}`);
      if (res.data.success) {
        fetchFaculty();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Format qualifications, specializations, and allocated subjects arrays from text inputs
    const qualArray = qualifications.split(',').map((q) => q.trim()).filter((q) => q.length > 0);
    const specArray = specialization.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
    const subArray = subjectsAllocated.split(',').map((s) => s.trim()).filter((s) => s.length > 0);

    try {
      if (isEditing) {
        const payload = {
          facultyId,
          firstName,
          lastName,
          designation,
          qualifications: qualArray,
          specialization: specArray,
          subjectsAllocated: subArray,
          joiningDate
        };
        const res = await api.put(`/faculty/${profileId}`, payload);
        if (res.data.success) {
          setFormOpen(false);
          fetchFaculty();
        }
      } else {
        // Create user
        const userRes = await api.post('/auth/register', {
          username,
          email,
          password,
          role // HOD or Faculty
        });

        const newUserId = userRes.data.user._id;

        // Create profile
        const profilePayload = {
          userId: newUserId,
          facultyId,
          firstName,
          lastName,
          designation,
          qualifications: qualArray,
          specialization: specArray,
          subjectsAllocated: subArray,
          joiningDate
        };

        const profileRes = await api.post('/faculty', profilePayload);
        if (profileRes.data.success) {
          setFormOpen(false);
          fetchFaculty();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save faculty profile.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-800">Faculty Management Console</h2>
          <p className="text-xs text-slate-500">Configure credentials, teaching tracks, and qualifications for department staff.</p>
        </div>
        <button
          onClick={openCreateForm}
          className="bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow flex items-center gap-1"
        >
          <AddIcon className="w-4 h-4" /> Add Faculty
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="max-w-md relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <SearchIcon className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search name, designation, specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
          />
        </div>
      </div>

      {/* Form Card Overlay modal */}
      {formOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Modify Faculty Profile' : 'Add New Faculty Member'}
          </h3>
          {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* User credentials (only during creation) */}
            {!isEditing && (
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">System Credentials</span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">Role Authority</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="Faculty">Faculty</option>
                      <option value="HOD">HOD (Associate Professor)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">Login Username</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="eg. girisha_r"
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
                      placeholder="eg. girisha@pesce.ac.in"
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
                      placeholder="eg. Faculty@123"
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Profile fields */}
            <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl space-y-4">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">Faculty Details</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Faculty ID</label>
                  <input
                    type="text"
                    required
                    value={facultyId}
                    onChange={(e) => setFacultyId(e.target.value)}
                    placeholder="eg. F002"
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Designation</label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    <option value="Professor">Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Associate Professor and Head">Associate Professor and Head</option>
                    <option value="Assistant Professor">Assistant Professor</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Date of Joining</label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Qualifications (comma-separated)</label>
                  <input
                    type="text"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="M.Tech, Ph.D."
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Specializations (comma-separated)</label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="Computer Vision, Machine Learning"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-500">Allocated Courses (comma-separated)</label>
                  <input
                    type="text"
                    value={subjectsAllocated}
                    onChange={(e) => setSubjectsAllocated(e.target.value)}
                    placeholder="Data Structures, Cloud Computing"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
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
                {isEditing ? 'Save Profile' : 'Register Faculty'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Directory Table Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : faculty.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white border border-slate-200 rounded-2xl">
          No faculty members found.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left">Faculty ID</th>
                  <th scope="col" className="px-6 py-4 text-left">Faculty Member</th>
                  <th scope="col" className="px-6 py-4 text-left">Designation</th>
                  <th scope="col" className="px-6 py-4 text-left">Qualifications</th>
                  <th scope="col" className="px-6 py-4 text-left">Courses Allocated</th>
                  <th scope="col" className="relative px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {faculty.map((member) => (
                  <tr key={member._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 whitespace-nowrap font-mono font-bold text-slate-900 uppercase">
                      {member.facultyId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-800">
                      {member.firstName} {member.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-medium">
                      {member.designation}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400 text-xs font-semibold">
                      {member.qualifications?.join(', ') || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-normal text-xs text-slate-500 max-w-xs">
                      {member.subjectsAllocated?.join(', ') || 'None allocated'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                      <button
                        onClick={() => openEditForm(member)}
                        className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 bg-primary-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold focus:outline-none"
                      >
                        <EditIcon className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(member._id)}
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 bg-red-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold focus:outline-none"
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

export default DashboardFaculty;
