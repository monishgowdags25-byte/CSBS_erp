import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CampaignIcon from '@mui/icons-material/Campaign';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PushPinIcon from '@mui/icons-material/PushPin';

const DashboardNotices = () => {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  // Form State
  const [noticeId, setNoticeId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('General');
  const [targetAudience, setTargetAudience] = useState(['Student', 'Faculty']);
  const [isPinned, setIsPinned] = useState(false);
  const [error, setError] = useState('');

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/notices');
      if (response.data.success) {
        setNotices(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch notices in dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const openCreateForm = () => {
    setNoticeId('');
    setTitle('');
    setContent('');
    setType('General');
    setTargetAudience(['Student', 'Faculty']);
    setIsPinned(false);
    setError('');
    setIsEditing(false);
    setFormOpen(true);
  };

  const openEditForm = (notice) => {
    setNoticeId(notice._id);
    setTitle(notice.title);
    setContent(notice.content);
    setType(notice.type);
    setTargetAudience(notice.targetAudience);
    setIsPinned(notice.isPinned);
    setError('');
    setIsEditing(true);
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    try {
      const res = await api.delete(`/notices/${id}`);
      if (res.data.success) {
        fetchNotices();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleAudienceChange = (role) => {
    if (targetAudience.includes(role)) {
      setTargetAudience(targetAudience.filter((r) => r !== role));
    } else {
      setTargetAudience([...targetAudience, role]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (targetAudience.length === 0) {
      setError('Please select at least one role for target audience.');
      return;
    }

    const payload = { title, content, type, targetAudience, isPinned };

    try {
      let res;
      if (isEditing) {
        res = await api.put(`/notices/${noticeId}`, payload);
      } else {
        res = await api.post('/notices', payload);
      }

      if (res.data.success) {
        setFormOpen(false);
        fetchNotices();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Saving notice failed.');
    }
  };

  const canManage = ['Super Admin', 'HOD', 'Faculty'].includes(user.role);

  return (
    <div className="space-y-6">
      {/* Console Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-800">Notice Console</h2>
          <p className="text-xs text-slate-500">Read and publish department announcements.</p>
        </div>
        {canManage && (
          <button
            onClick={openCreateForm}
            className="bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
          >
            Create Notice
          </button>
        )}
      </div>

      {/* Form Card Overlay modal */}
      {formOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-bold text-slate-800">
            {isEditing ? 'Modify Notice Announcement' : 'Publish New Notice'}
          </h3>
          {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-slate-500">Notice Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Notice headline..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-slate-500">Announcement Content</label>
              <textarea
                required
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Detailed notice body..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Category Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  <option value="General">General Notice</option>
                  <option value="Academic">Academic Notice</option>
                  <option value="Placement">Placement Notice</option>
                </select>
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="w-4 h-4 border-slate-300 rounded text-amber-500 focus:ring-amber-500"
                  />
                  Pin to Top of Feed
                </label>
              </div>
            </div>

            {/* Target Audience selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-500">Target Audience</label>
              <div className="flex flex-wrap gap-4 text-sm text-slate-700">
                {['Super Admin', 'HOD', 'Faculty', 'Student', 'Alumni', 'Guest'].map((role) => (
                  <label key={role} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={targetAudience.includes(role)}
                      onChange={() => handleAudienceChange(role)}
                      className="w-4 h-4 border-slate-300 rounded text-primary-600 focus:ring-primary-500"
                    />
                    {role}
                  </label>
                ))}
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
                {isEditing ? 'Update Notice' : 'Post Notice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notices Feed */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : notices.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white border border-slate-200 rounded-2xl">
          No notices found.
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice) => {
            const isCreator = notice.postedBy?._id === user.id;
            const canEditOrDelete = isCreator || ['Super Admin', 'HOD'].includes(user.role);

            return (
              <div
                key={notice._id}
                className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col md:flex-row justify-between gap-4 ${
                  notice.isPinned ? 'border-l-4 border-l-amber-500 border-primary-100 bg-amber-50/5' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 font-bold uppercase text-primary-600 bg-primary-50 px-2 py-0.5 rounded">
                      <CampaignIcon className="w-3.5 h-3.5" /> {notice.type}
                    </span>
                    <span>•</span>
                    <span>Audience: {notice.targetAudience?.join(', ')}</span>
                    <span>•</span>
                    <span>By: {notice.postedBy?.username}</span>
                    <span>•</span>
                    <span>{new Date(notice.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                  </div>

                  <h4 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2 leading-tight">
                    {notice.isPinned && <PushPinIcon className="w-4 h-4 text-amber-500 rotate-45" />}
                    {notice.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {notice.content}
                  </p>
                </div>

                {/* Edit/Delete Actions */}
                {canManage && canEditOrDelete && (
                  <div className="flex md:flex-col justify-end gap-2 flex-shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 md:pl-4">
                    <button
                      onClick={() => openEditForm(notice)}
                      className="text-primary-600 hover:text-primary-700 bg-primary-50 p-2 rounded-lg hover:bg-primary-100 flex items-center gap-1 text-xs font-semibold focus:outline-none"
                    >
                      <EditIcon className="w-4 h-4" /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(notice._id)}
                      className="text-red-600 hover:text-red-700 bg-red-50 p-2 rounded-lg hover:bg-red-100 flex items-center gap-1 text-xs font-semibold focus:outline-none"
                    >
                      <DeleteIcon className="w-4 h-4" /> Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DashboardNotices;
