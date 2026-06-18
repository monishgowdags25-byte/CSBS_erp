import React from 'react';
import VerifiedIcon from '@mui/icons-material/Verified';

const About = () => {
  const missions = [
    { code: 'M1', desc: 'Adopt best practices in teaching and learning leveraging dedicated faculty, infrastructure, and curriculum.' },
    { code: 'M2', desc: 'Strengthen industry partnerships for hands-on experience, internships, mentorship, employability.' },
    { code: 'M3', desc: 'Inculcate ethics, entrepreneurial skills, product-development mindset, business acumen.' },
    { code: 'M4', desc: 'Nurture lifelong learning, research, and creative problem-solving.' }
  ];

  const peos = [
    'Integrate computer science engineering and business management frameworks to lead systems development and organizational analytics.',
    'Sustain continuous professional learning, adapting effectively to emerging technological architectures and business landscapes.',
    'Engage in responsible design and research practices maintaining high ethical values and global societal consciousness.',
    'Demonstrate leadership, effective collaborative teamwork, and communication excellence in international workspaces.'
  ];

  const psos = [
    { code: 'PSO-1', desc: 'Apply critical computing and software engineering foundations to build algorithms and systems using mathematical, engineering, and managerial techniques.' },
    { code: 'PSO-2', desc: 'Excel as techno-managerial engineering professionals, business architects, startup founders, and research practitioners via Systems Informatics.' }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12 animate-fade-in">
      {/* Intro Header */}
      <section className="text-center space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-primary-600">PESCE Mandya — Estd. 1962</span>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
          Program Profile & Objectives
        </h1>
        <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          The B.E. in Computer Science & Business Systems (CSBS) is a four-year UG program designed to address the growing demand for software engineers with deep commercial acumen.
        </p>
      </section>

      {/* Vision & Mission Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <div className="bg-gradient-to-br from-primary-900 to-indigo-950 text-white p-8 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-xl font-bold tracking-wide border-b border-primary-800 pb-2">Department Vision</h2>
          <p className="text-slate-200 text-sm leading-relaxed italic">
            "The Department aspires to cultivate a community of globally skilled, ethically sound, socially responsible and Industry-ready engineers through a holistic education approach."
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-slate-900 tracking-wide border-b border-slate-100 pb-2">Department Mission</h2>
          <ul className="space-y-3">
            {missions.map((m) => (
              <li key={m.code} className="flex gap-3 items-start text-xs sm:text-sm text-slate-600">
                <span className="px-2 py-0.5 rounded font-bold text-xs bg-primary-50 text-primary-700 mt-0.5">
                  {m.code}
                </span>
                <span>{m.desc}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* TCS Collaboration details */}
      <section className="bg-slate-100 border border-slate-200 rounded-2xl p-6 md:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <VerifiedIcon className="text-primary-600" />
          <h2 className="text-lg font-bold text-slate-900">Curriculum Collaboration</h2>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          The curriculum for this program was developed by Tata Consultancy Services (TCS) in alignment with AICTE guidelines. The program ensures that students develop capabilities in core computer science, software engineering, financial modeling, design thinking, enterprise software architecture, and corporate communication.
        </p>
      </section>

      {/* PEOs and PSOs */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
            Program Educational Objectives (PEOs)
          </h2>
          <ul className="space-y-3">
            {peos.map((peo, idx) => (
              <li key={idx} className="flex gap-3 items-start text-xs sm:text-sm text-slate-600">
                <span className="font-bold text-primary-500 mt-0.5">{idx + 1}.</span>
                <span>{peo}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
            Program Specific Outcomes (PSOs)
          </h2>
          <ul className="space-y-4">
            {psos.map((pso) => (
              <li key={pso.code} className="space-y-1">
                <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded border border-indigo-200">
                  {pso.code}
                </span>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pso.desc}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default About;
