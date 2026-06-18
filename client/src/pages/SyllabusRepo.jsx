import React, { useEffect, useState } from 'react';
import api from '../services/api';
import SearchIcon from '@mui/icons-material/Search';
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';

const SyllabusRepo = () => {
  const [syllabi, setSyllabi] = useState([]);
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('');
  const [track, setTrack] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchSyllabi = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (semester) params.append('semester', semester);
      if (track) params.append('track', track);

      const response = await api.get(`/syllabus?${params.toString()}`);
      if (response.data.success) {
        setSyllabi(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load syllabus repository', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyllabi();
  }, [search, semester, track]);

  const resolveDownloadUrl = (filePath) => {
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    const serverHost = apiBase.replace('/api/v1', '');
    return `${serverHost}${filePath}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-display font-extrabold text-slate-900">Syllabus Repository</h1>
        <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base">
          Access the academic syllabus files mapped to semesters and curriculum tracks.
        </p>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="w-full md:w-80 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <SearchIcon className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search subject code or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
          />
        </div>

        {/* Filters Group */}
        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4 items-center">
          {/* Semester select */}
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full sm:w-40 px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              <option key={num} value={num}>Semester {num}</option>
            ))}
          </select>

          {/* Track select */}
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="w-full sm:w-64 px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
          >
            <option value="">All Tracks</option>
            <option value="Technical Computing Track">Technical Computing Track</option>
            <option value="Business Systems Track">Business Systems Track</option>
          </select>
        </div>
      </div>

      {/* Syllabus Grid/Table */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : syllabi.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          No syllabus documents found matching filters.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          {/* Desktop Table View */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Subject Code
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Subject Name
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Semester
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Academic Track
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Version
                  </th>
                  <th scope="col" className="relative px-6 py-4">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200 text-sm">
                {syllabi.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 whitespace-nowrap font-mono font-bold text-primary-700">
                      {item.subjectCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">
                      {item.subjectName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      Semester {item.semester}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                        item.track === 'Technical Computing Track'
                          ? 'bg-primary-50 text-primary-700 border border-primary-100'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                      }`}>
                        {item.track}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-mono text-xs">
                      v{item.version}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a
                        href={resolveDownloadUrl(item.syllabusPdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-semibold focus:outline-none"
                      >
                        <DownloadForOfflineIcon className="w-5 h-5" /> Download PDF
                      </a>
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

export default SyllabusRepo;
