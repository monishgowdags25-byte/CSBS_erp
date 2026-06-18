import React, { useEffect, useState } from 'react';
import api from '../services/api';
import SearchIcon from '@mui/icons-material/Search';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';

const FacultyDirectory = () => {
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/faculty?search=${search}`);
      if (response.data.success) {
        setFaculty(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load faculty directory', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-display font-extrabold text-slate-900">Faculty Directory</h1>
        <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base">
          Meet the academic experts steering the B.E. CSBS curriculum at PESCE Mandya.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="max-w-md mx-auto relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <SearchIcon className="w-5 h-5" />
        </div>
        <input
          type="text"
          placeholder="Search name, designation, or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="block w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
        />
      </div>

      {/* Faculty Cards Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : faculty.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          No faculty members matched your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {faculty.map((member) => (
            <div
              key={member._id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                {/* Avatar Placeholder */}
                <div className="w-14 h-14 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100">
                  <PersonOutlineIcon className="w-7 h-7" />
                </div>
                {/* Profile Details */}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">
                    {member.firstName} {member.lastName}
                  </h3>
                  <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                    {member.designation}
                  </span>
                </div>
                {/* Qualifications */}
                {member.qualifications?.length > 0 && (
                  <div className="text-xs text-slate-400">
                    <strong>Credentials:</strong> {member.qualifications.join(', ')}
                  </div>
                )}
                {/* Specializations Badges */}
                {member.specialization?.length > 0 && (
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold uppercase text-slate-400">Expertise:</span>
                    <div className="flex flex-wrap gap-1">
                      {member.specialization.map((spec, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-medium border border-slate-200"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Subject Allocations */}
              {member.subjectsAllocated?.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-1">
                  <span className="block text-[10px] font-bold uppercase text-slate-400">Teaching:</span>
                  <div className="flex flex-wrap gap-1">
                    {member.subjectsAllocated.map((sub, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] bg-primary-50 text-primary-600 font-semibold border border-primary-100"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FacultyDirectory;
