import React, { useState } from 'react';
import CallIcon from '@mui/icons-material/Call';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12 animate-fade-in">
      <section className="text-center space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-primary-600">Get in touch</span>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
          Contact CSBS Office
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
          Have questions regarding syllabus pathways, TCS collaborations, or industry internships? Write to us.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Info Column */}
        <div className="lg:col-span-5 bg-gradient-to-br from-primary-900 to-indigo-950 text-white rounded-2xl p-8 space-y-8 shadow flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="text-xl font-bold tracking-wide">CSBS Department</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              PES College of Engineering, <br />
              Mandya - 571401, Karnataka, India.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4 items-center text-sm">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-primary-400">
                <CallIcon />
              </div>
              <div>
                <span className="block text-xs text-slate-400 font-bold uppercase">Phone Enquiry</span>
                <span className="font-semibold text-slate-200">+91 (08232) 220043</span>
              </div>
            </div>

            <div className="flex gap-4 items-center text-sm">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-primary-400">
                <EmailIcon />
              </div>
              <div>
                <span className="block text-xs text-slate-400 font-bold uppercase">Email Enquiry</span>
                <span className="font-semibold text-slate-200">csbs@pesce.ac.in</span>
              </div>
            </div>

            <div className="flex gap-4 items-center text-sm">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-primary-400">
                <LocationOnIcon />
              </div>
              <div>
                <span className="block text-xs text-slate-400 font-bold uppercase">Campus Location</span>
                <span className="font-semibold text-slate-200">PESCE Mandya Main Block, Room 204</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 text-xs text-slate-400 leading-relaxed">
            Office timings: Monday - Friday 9:00 AM to 5:00 PM <br />
            Saturday 9:00 AM to 1:00 PM.
          </div>
        </div>

        {/* Message Form Column */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
          <h3 className="text-xl font-bold text-slate-800">Send an inquiry ticket</h3>

          {submitted && (
            <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm p-4 rounded-xl">
              ✔ Inquiry sent! Our departmental desk office will reply shortly.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Your name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase text-slate-500">Message inquiry</label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow"
            >
              Submit Ticket
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
