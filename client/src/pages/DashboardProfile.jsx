import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const DashboardProfile = () => {
  const { user, profile, updateProfileState } = useAuth();
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State variables
  const [studentContact, setStudentContact] = useState('');
  const [parentContact, setParentContact] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');

  const [facFirstName, setFacFirstName] = useState('');
  const [facLastName, setFacLastName] = useState('');
  const [facQualifications, setFacQualifications] = useState('');
  const [facSpecialization, setFacSpecialization] = useState('');

  useEffect(() => {
    if (profile) {
      if (user.role === 'Student') {
        setStudentContact(profile.contactNo || '');
        setParentContact(profile.parentContact || '');
        setDob(profile.dob ? profile.dob.split('T')[0] : '');
        setAddress(profile.address || '');
      } else if (['Faculty', 'HOD'].includes(user.role)) {
        setFacFirstName(profile.firstName || '');
        setFacLastName(profile.lastName || '');
        setFacQualifications(profile.qualifications?.join(', ') || '');
        setFacSpecialization(profile.specialization?.join(', ') || '');
      }
    }
  }, [profile, user]);

  if (!profile) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-400">
        No profile is associated with this system account.
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      let res;
      if (user.role === 'Student') {
        const payload = {
          contactNo: studentContact,
          parentContact,
          dob,
          address
        };
        res = await api.put(`/students/${profile._id}`, payload);
      } else {
        const payload = {
          firstName: facFirstName,
          lastName: facLastName,
          qualifications: facQualifications.split(',').map((q) => q.trim()).filter((q) => q.length > 0),
          specialization: facSpecialization.split(',').map((s) => s.trim()).filter((s) => s.length > 0)
        };
        res = await api.put(`/faculty/${profile._id}`, payload);
      }

      if (res.data.success) {
        updateProfileState(res.data.data);
        setSuccessMsg('Profile updated successfully!');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Profile save failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStudentForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Read-only academics */}
      <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
        <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Academic File (Read Only)</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="block text-slate-400">USN / Student ID</span>
            <strong className="text-slate-800 uppercase">{profile.studentId}</strong>
          </div>
          <div>
            <span className="block text-slate-400">Section / Roll</span>
            <strong className="text-slate-800">Sem {profile.semester} — Sec {profile.section} (Roll: {profile.rollNo})</strong>
          </div>
          <div>
            <span className="block text-slate-400">CGPA Metric</span>
            <strong className="text-primary-600 font-bold">{profile.academicDetails?.cgpa || '8.9'}</strong>
          </div>
        </div>
      </div>

      {/* Editable Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase text-slate-500">Contact Number</label>
          <input
            type="text"
            value={studentContact}
            onChange={(e) => setStudentContact(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase text-slate-500">Parent contact</label>
          <input
            type="text"
            value={parentContact}
            onChange={(e) => setParentContact(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase text-slate-500">Date of Birth</label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-bold uppercase text-slate-500">Home address</label>
        <textarea
          rows={3}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow"
      >
        {isSubmitting ? 'Saving...' : 'Save Profile details'}
      </button>
    </form>
  );

  const renderFacultyForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Read-only details */}
      <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
        <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Position Records (Read Only)</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="block text-slate-400">Faculty ID</span>
            <strong className="text-slate-800 uppercase">{profile.facultyId}</strong>
          </div>
          <div>
            <span className="block text-slate-400">Designation</span>
            <strong className="text-slate-800">{profile.designation}</strong>
          </div>
          <div>
            <span className="block text-slate-400">Course Allocations</span>
            <strong className="text-slate-800">{profile.subjectsAllocated?.join(', ') || 'None allocated'}</strong>
          </div>
        </div>
      </div>

      {/* Editable Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase text-slate-500">First Name</label>
          <input
            type="text"
            required
            value={facFirstName}
            onChange={(e) => setFacFirstName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold uppercase text-slate-500">Last Name</label>
          <input
            type="text"
            required
            value={facLastName}
            onChange={(e) => setFacLastName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-bold uppercase text-slate-500">Qualifications (comma-separated)</label>
        <input
          type="text"
          value={facQualifications}
          onChange={(e) => setFacQualifications(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-bold uppercase text-slate-500">Specializations (comma-separated)</label>
        <input
          type="text"
          value={facSpecialization}
          onChange={(e) => setFacSpecialization(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow"
      >
        {isSubmitting ? 'Saving...' : 'Save Profile details'}
      </button>
    </form>
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-800">My Profile</h2>
        <p className="text-xs text-slate-500">Configure your personal contact card and review your academic file.</p>
      </div>

      {successMsg && <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 p-3 rounded-lg">✔ {successMsg}</div>}
      {errorMsg && <div className="text-xs text-red-700 bg-red-50 border border-red-100 p-3 rounded-lg">⚠️ {errorMsg}</div>}

      {user.role === 'Student' ? renderStudentForm() : renderFacultyForm()}
    </div>
  );
};

export default DashboardProfile;
