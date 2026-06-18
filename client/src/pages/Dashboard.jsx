import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ApartmentIcon from '@mui/icons-material/Apartment';
import GroupIcon from '@mui/icons-material/Group';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import CampaignIcon from '@mui/icons-material/Campaign';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';

const Dashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({ studentCount: 0, facultyCount: 0, noticeCount: 0, syllabusCount: 0 });

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((res) => {
        if (res.data.success) {
          setStats(res.data.data);
        }
      })
      .catch((err) => console.log('Console Stats fetch failed', err));
  }, []);

  const renderAdminWidgets = () => (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600">
            <GroupIcon />
          </div>
          <div>
            <span className="block text-2xl font-bold text-slate-900">{stats.studentCount}</span>
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Students</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <GroupIcon />
          </div>
          <div>
            <span className="block text-2xl font-bold text-slate-900">{stats.facultyCount}</span>
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Faculty Advisors</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <LibraryBooksIcon />
          </div>
          <div>
            <span className="block text-2xl font-bold text-slate-900">{stats.syllabusCount}</span>
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Syllabi Files</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CampaignIcon />
          </div>
          <div>
            <span className="block text-2xl font-bold text-slate-900">{stats.noticeCount}</span>
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Bulletin Board</span>
          </div>
        </div>
      </div>

      {/* Action Shortcut Panel */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800">Administrative Tasks</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/dashboard/students"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary-400 hover:shadow-sm transition-all space-y-3"
          >
            <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
              <GroupIcon className="w-5 h-5" />
            </div>
            <span className="block font-bold text-sm text-slate-800">Manage Students</span>
            <span className="block text-xs text-slate-500">Configure student files and sections.</span>
          </Link>

          <Link
            to="/dashboard/faculty"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-400 hover:shadow-sm transition-all space-y-3"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <GroupIcon className="w-5 h-5" />
            </div>
            <span className="block font-bold text-sm text-slate-800">Manage Faculty</span>
            <span className="block text-xs text-slate-500">Configure qualifications & courses.</span>
          </Link>

          <Link
            to="/dashboard/notices"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-400 hover:shadow-sm transition-all space-y-3"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CampaignIcon className="w-5 h-5" />
            </div>
            <span className="block font-bold text-sm text-slate-800">Post Announcement</span>
            <span className="block text-xs text-slate-500">Add notices to the board.</span>
          </Link>

          <Link
            to="/dashboard/syllabus"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-amber-400 hover:shadow-sm transition-all space-y-3"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <LibraryBooksIcon className="w-5 h-5" />
            </div>
            <span className="block font-bold text-sm text-slate-800">Upload Syllabus</span>
            <span className="block text-xs text-slate-500">Add new syllabus PDFs.</span>
          </Link>
        </div>
      </div>
    </div>
  );

  const renderFacultyWidgets = () => (
    <div className="space-y-8">
      {/* Profile summary card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="flex items-center gap-4 md:col-span-2">
          <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-700 font-bold border border-indigo-100 text-lg">
            {profile?.firstName?.charAt(0)}{profile?.lastName?.charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{profile?.firstName} {profile?.lastName}</h3>
            <span className="text-xs text-slate-500 block">{profile?.designation} • Faculty ID: {profile?.facultyId}</span>
            <span className="text-xs text-slate-400 block mt-1">Qualifications: {profile?.qualifications?.join(', ')}</span>
          </div>
        </div>
        <div className="border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 space-y-1">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Specialization:</span>
          <div className="flex flex-wrap gap-1">
            {profile?.specialization?.map((spec, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-medium">
                {spec}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Course Assignments */}
      {profile?.subjectsAllocated?.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800">Assigned Courses</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {profile.subjectsAllocated.map((sub, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
                <span className="px-2 py-0.5 rounded text-[10px] bg-primary-50 text-primary-700 font-bold">Allocated</span>
                <h4 className="font-bold text-sm text-slate-800">{sub}</h4>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick shortcuts */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800">Faculty Shortcuts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/dashboard/notices"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary-400 hover:shadow-sm transition-all flex items-center gap-4"
          >
            <CampaignIcon className="text-emerald-600 w-8 h-8" />
            <div>
              <span className="block font-bold text-sm text-slate-800">Post Announcement</span>
              <span className="block text-xs text-slate-400">Post new update memo</span>
            </div>
          </Link>
          <Link
            to="/dashboard/syllabus"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary-400 hover:shadow-sm transition-all flex items-center gap-4"
          >
            <LibraryBooksIcon className="text-amber-600 w-8 h-8" />
            <div>
              <span className="block font-bold text-sm text-slate-800">Browse Syllabus</span>
              <span className="block text-xs text-slate-400">Download curriculum plans</span>
            </div>
          </Link>
          <Link
            to="/dashboard/profile"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary-400 hover:shadow-sm transition-all flex items-center gap-4"
          >
            <PersonOutlineIcon className="text-indigo-600 w-8 h-8" />
            <div>
              <span className="block font-bold text-sm text-slate-800">My Profile</span>
              <span className="block text-xs text-slate-400">Configure profile details</span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );

  const renderStudentWidgets = () => (
    <div className="space-y-8">
      {/* Student Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="flex items-center gap-4 md:col-span-2">
          <div className="w-14 h-14 rounded-full bg-primary-50 flex items-center justify-center text-primary-700 font-bold border border-primary-100 text-lg">
            {profile?.firstName?.charAt(0)}{profile?.lastName?.charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{profile?.firstName} {profile?.lastName}</h3>
            <span className="text-xs text-slate-500 block">USN: {profile?.studentId} • Roll No: {profile?.rollNo || 'N/A'}</span>
            <span className="text-xs text-slate-400 block mt-1">
              Semester {profile?.semester} • Section {profile?.section}
            </span>
          </div>
        </div>
        <div className="border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 space-y-1 text-center md:text-left">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Academic Score:</span>
          <span className="block text-2xl font-extrabold text-primary-600">{profile?.academicDetails?.cgpa || '8.9'} <span className="text-xs font-medium text-slate-400">CGPA</span></span>
        </div>
      </div>

      {/* Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/dashboard/syllabus"
          className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary-400 hover:shadow-sm transition-all space-y-3"
        >
          <LibraryBooksIcon className="text-amber-500 w-8 h-8" />
          <span className="block font-bold text-sm text-slate-800">Syllabus Archive</span>
          <p className="text-xs text-slate-400">Download curriculum plans and modules for semester {profile?.semester}.</p>
        </Link>

        <Link
          to="/dashboard/notices"
          className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary-400 hover:shadow-sm transition-all space-y-3"
        >
          <CampaignIcon className="text-emerald-500 w-8 h-8" />
          <span className="block font-bold text-sm text-slate-800">Department notices</span>
          <p className="text-xs text-slate-400">View recent notifications and placement alerts for CSBS students.</p>
        </Link>

        <Link
          to="/dashboard/profile"
          className="bg-white border border-slate-200 rounded-xl p-5 hover:border-primary-400 hover:shadow-sm transition-all space-y-3"
        >
          <PersonOutlineIcon className="text-indigo-500 w-8 h-8" />
          <span className="block font-bold text-sm text-slate-800">Academic profile</span>
          <p className="text-xs text-slate-400">Review address records, parent contacts, and update personal details.</p>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-900 to-indigo-950 text-white p-6 md:p-8 rounded-2xl shadow-sm relative overflow-hidden flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-primary-300 uppercase tracking-wider">Console Console</span>
          <h2 className="text-xl md:text-2xl font-display font-extrabold text-white">
            Welcome back, {profile ? `${profile.firstName} ${profile.lastName}` : user.username}!
          </h2>
          <p className="text-xs text-slate-300">
            PES College of Engineering CSBS Administration portal.
          </p>
        </div>
        <div className="flex-shrink-0 relative z-10">
          <span className="px-3 py-1 rounded bg-white/10 border border-white/20 text-xs font-semibold text-white uppercase tracking-wider backdrop-blur-sm">
            {user.role} role
          </span>
        </div>
      </div>

      {/* Main Role-aware display panel */}
      {['Super Admin', 'HOD'].includes(user.role) && renderAdminWidgets()}
      {user.role === 'Faculty' && renderFacultyWidgets()}
      {user.role === 'Student' && renderStudentWidgets()}
      {user.role === 'Guest' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center py-12 text-slate-400 space-y-2">
          <SettingsSuggestIcon className="w-12 h-12 text-slate-300" />
          <p>You are logged in as a Guest. Guest accounts have access restricted to read-only landing pages.</p>
          <Link to="/" className="text-primary-600 hover:underline text-sm font-semibold">Return to Home</Link>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
