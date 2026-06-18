import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ApartmentIcon from '@mui/icons-material/Apartment';
import TimelineIcon from '@mui/icons-material/Timeline';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const Home = () => {
  const [stats, setStats] = useState({ studentCount: 60, facultyCount: 5, noticeCount: 0, syllabusCount: 4 });
  const [recentNotice, setRecentNotice] = useState(null);

  useEffect(() => {
    // Fetch stats
    api.get('/dashboard/stats')
      .then((res) => {
        if (res.data.success) {
          setStats(res.data.data);
        }
      })
      .catch((err) => console.log('Stats fetch failed', err));

    // Fetch notices
    api.get('/notices')
      .then((res) => {
        if (res.data.success && res.data.data.length > 0) {
          setRecentNotice(res.data.data[0]); // get first/pinned notice
        }
      })
      .catch((err) => console.log('Notices fetch failed', err));
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-primary-950 text-white py-20 px-4">
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(74,111,165,0.15),transparent_50%)]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8 space-y-6">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-primary-500/20 text-primary-400 border border-primary-500/30">
              Department of Computer Science & Business Systems
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold text-white tracking-tight leading-tight">
              Where Technology Meets <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-400 via-indigo-300 to-amber-300">
                Business Intelligence
              </span>
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl font-light leading-relaxed">
              PES College of Engineering, Mandya offers a specialized curriculum designed in partnership with Tata Consultancy Services (TCS) to develop techno-managerial professionals with critical computing and business foundations.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/about"
                className="px-6 py-3 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-semibold shadow-lg hover:shadow transition-all flex items-center gap-2"
              >
                Learn About Program <ChevronRightIcon />
              </Link>
              <Link
                to="/syllabus"
                className="px-6 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-medium transition-colors"
              >
                View Syllabus
              </Link>
            </div>
          </div>
          <div className="lg:col-span-4 hidden lg:block">
            {/* TCS Partnership card */}
            <div className="dark-glass-panel p-6 rounded-2xl shadow-xl space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold">
                TCS
              </div>
              <span className="block font-semibold text-white text-lg">Official Collaboration</span>
              <p className="text-sm text-slate-400 leading-relaxed">
                Tata Consultancy Services partnered with leading academics to design the curriculum parameters, ensuring graduating students acquire high-demand enterprise-focused capabilities.
              </p>
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-500">
                Founding Batch Academic Year: 2023-24
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
              <ApartmentIcon />
            </div>
            <div>
              <span className="block text-2xl font-bold text-slate-900">{stats.studentCount || 60}</span>
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Enrolled Students</span>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <TimelineIcon />
            </div>
            <div>
              <span className="block text-2xl font-bold text-slate-900">{stats.facultyCount || 5}</span>
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Faculty Advisors</span>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <LibraryBooksIcon />
            </div>
            <div>
              <span className="block text-2xl font-bold text-slate-900">{stats.syllabusCount || 4}</span>
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Core Subjects</span>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <ApartmentIcon />
            </div>
            <div>
              <span className="block text-2xl font-bold text-slate-900">60 / yr</span>
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Annual Intake</span>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Tracks Breakdown */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-display font-bold text-slate-900">Dual Track Academic Architecture</h2>
          <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base">
            Students are balanced across computing science competencies and modern business systems concepts.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 hover:shadow-md transition-shadow">
            <div className="inline-block p-3 rounded-lg bg-primary-50 text-primary-600 font-bold">
              Track 01
            </div>
            <h3 className="text-xl font-bold text-slate-900">Technical Computing Track</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Builds computational capacity focusing on software development architectures, systems analysis, algorithm complexity, data models, and network paradigms.
            </p>
            <ul className="space-y-2 text-sm text-slate-500">
              <li className="flex items-center gap-2">✔ Data Structures & Algorithms</li>
              <li className="flex items-center gap-2">✔ Database Systems Management</li>
              <li className="flex items-center gap-2">✔ Full Stack Web & Cloud Architectures</li>
            </ul>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 hover:shadow-md transition-shadow">
            <div className="inline-block p-3 rounded-lg bg-indigo-50 text-indigo-600 font-bold">
              Track 02
            </div>
            <h3 className="text-xl font-bold text-slate-900">Business Systems Track</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Introduces strategic organizational intelligence, product innovation life-cycles, financial accounting principles, enterprise applications, and marketing strategies.
            </p>
            <ul className="space-y-2 text-sm text-slate-500">
              <li className="flex items-center gap-2">✔ Enterprise Product Frameworks</li>
              <li className="flex items-center gap-2">✔ Financial Management & Accounting</li>
              <li className="flex items-center gap-2">✔ Design Thinking & Operations Research</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Latest Bulletin preview */}
      {recentNotice && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-200/60 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-primary-100 text-primary-700">
                Notice Update
              </span>
              <h3 className="text-lg md:text-xl font-bold text-slate-900">
                {recentNotice.title}
              </h3>
              <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {recentNotice.content}
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link
                to="/notices"
                className="inline-block px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 font-semibold border border-slate-200 shadow-sm hover:shadow transition-all text-sm"
              >
                Go to Notice Board
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
