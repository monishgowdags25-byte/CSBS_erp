import React, { useEffect, useState } from 'react';
import api from '../services/api';
import CampaignIcon from '@mui/icons-material/Campaign';
import PushPinIcon from '@mui/icons-material/PushPin';

const NoticeBoard = () => {
  const [notices, setNotices] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const url = category ? `/notices?type=${category}` : '/notices';
      const response = await api.get(url);
      if (response.data.success) {
        setNotices(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load notices', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [category]);

  const categories = [
    { label: 'All Announcements', value: '' },
    { label: 'Academic', value: 'Academic' },
    { label: 'Placements', value: 'Placement' },
    { label: 'General', value: 'General' }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-display font-extrabold text-slate-900">Notice Bulletin</h1>
        <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base">
          Academic notices, placement opportunities, and events from the CSBS Department office.
        </p>
      </div>

      {/* Category Tab Filters */}
      <div className="flex flex-wrap gap-2 justify-center border-b border-slate-200 pb-4">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`px-4.5 py-1.5 rounded-lg text-sm font-semibold transition-colors focus:outline-none ${
              category === cat.value
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Notices List */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : notices.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          No notices found in this category.
        </div>
      ) : (
        <div className="space-y-6">
          {notices.map((notice) => (
            <div
              key={notice._id}
              className={`bg-white rounded-2xl border p-6 shadow-sm transition-all duration-200 hover:shadow-md relative overflow-hidden flex flex-col justify-between ${
                notice.isPinned
                  ? 'border-l-4 border-l-amber-500 border-primary-100 bg-amber-50/10'
                  : 'border-slate-200'
              }`}
            >
              {/* Pin indicator */}
              {notice.isPinned && (
                <div className="absolute top-4 right-4 text-amber-500 flex items-center gap-1 text-xs font-semibold">
                  <PushPinIcon className="w-4 h-4 rotate-45" /> Pinned
                </div>
              )}

              <div className="space-y-4">
                {/* Notice Header Metadata */}
                <div className="flex flex-wrap gap-2 items-center text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wide text-primary-600 px-2 py-0.5 bg-primary-50 rounded">
                    <CampaignIcon className="w-3.5 h-3.5" /> {notice.type}
                  </span>
                  <span>•</span>
                  <span>Posted by: {notice.postedBy?.username} ({notice.postedBy?.role})</span>
                  <span>•</span>
                  <span>{new Date(notice.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">
                    {notice.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                    {notice.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NoticeBoard;
