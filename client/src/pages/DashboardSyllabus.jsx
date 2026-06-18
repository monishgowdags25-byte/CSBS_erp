import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';
import DeleteIcon from '@mui/icons-material/Delete';

const DashboardSyllabus = () => {
  const { user } = useAuth();
  const [syllabi, setSyllabi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [semester, setSemester] = useState('1');
  const [track, setTrack] = useState('Technical Computing Track');
  const [file, setFile] = useState(null);
  const [version, setVersion] = useState('1.0.0');
  const [error, setError] = useState('');

  const fetchSyllabi = async () => {
    setLoading(true);
    try {
      const response = await api.get('/syllabus');
      if (response.data.success) {
        setSyllabi(response.data.data);
      }
    } catch (err) {
      console.error('Failed to load syllabus in console', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyllabi();
  }, []);

  const openCreateForm = () => {
    setSubjectCode('');
    setSubjectName('');
    setSemester('1');
    setTrack('Technical Computing Track');
    setFile(null);
    setVersion('1.0.0');
    setError('');
    setFormOpen(true);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this syllabus?')) return;
    try {
      const res = await api.delete(`/syllabus/${id}`);
      if (res.data.success) {
        fetchSyllabi();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a syllabus PDF file to upload.');
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('subjectCode', subjectCode);
    formData.append('subjectName', subjectName);
    formData.append('semester', semester);
    formData.append('track', track);
    formData.append('version', version);
    formData.append('file', file);

    try {
      const res = await api.post('/syllabus', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        setFormOpen(false);
        fetchSyllabi();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resolveDownloadUrl = (filePath) => {
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    const serverHost = apiBase.replace('/api/v1', '');
    return `${serverHost}${filePath}`;
  };

  const isAdminOrHOD = ['Super Admin', 'HOD'].includes(user.role);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-800">Syllabus repository Console</h2>
          <p className="text-xs text-slate-500">Download and configure subject syllabus details.</p>
        </div>
        {isAdminOrHOD && (
          <button
            onClick={openCreateForm}
            className="bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow"
          >
            Upload Syllabus
          </button>
        )}
      </div>

      {/* Form Dialog Box */}
      {formOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-bold text-slate-800">Upload Subject Syllabus</h3>
          {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Subject Code</label>
                <input
                  type="text"
                  required
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  placeholder="eg. 23CB31"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Subject Name</label>
                <input
                  type="text"
                  required
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="eg. Data Structures and Algorithms"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                    <option key={num} value={num}>Semester {num}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-500">Academic Track</label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  <option value="Technical Computing Track">Technical Computing Track</option>
                  <option value="Business Systems Track">Business Systems Track</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Syllabus PDF File</label>
                <input
                  type="file"
                  required
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Version Tag</label>
                <input
                  type="text"
                  required
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="eg. 1.0.0"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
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
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow flex items-center gap-2"
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                ) : (
                  'Upload PDF'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Syllabi List Table */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : syllabi.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white border border-slate-200 rounded-2xl">
          No syllabus documents found.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left">Subject Code</th>
                  <th scope="col" className="px-6 py-4 text-left">Subject Name</th>
                  <th scope="col" className="px-6 py-4 text-left">Semester</th>
                  <th scope="col" className="px-6 py-4 text-left">Academic Track</th>
                  <th scope="col" className="px-6 py-4 text-left">Version</th>
                  <th scope="col" className="relative px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200 text-sm">
                {syllabi.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 whitespace-nowrap font-mono font-bold text-primary-700">
                      {item.subjectCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-900">
                      {item.subjectName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">
                      Semester {item.semester}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        {item.track}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-slate-400">
                      v{item.version}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-3">
                      <a
                        href={resolveDownloadUrl(item.syllabusPdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-semibold focus:outline-none"
                      >
                        <DownloadForOfflineIcon className="w-5 h-5" /> Get PDF
                      </a>
                      {isAdminOrHOD && (
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="inline-flex items-center gap-1.5 text-red-600 hover:text-red-700 font-semibold focus:outline-none"
                        >
                          <DeleteIcon className="w-5 h-5" /> Remove
                        </button>
                      )}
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

export default DashboardSyllabus;
