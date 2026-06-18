import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ApartmentIcon from '@mui/icons-material/Apartment';
import InfoIcon from '@mui/icons-material/Info';

const Login = () => {
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.message);
    }
  };

  const fillSeededCreds = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        {/* Portal Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-primary-50 items-center justify-center text-primary-600 border border-primary-100 mb-2">
            <ApartmentIcon className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-display font-extrabold text-slate-900">
            Console Login
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Enter credentials to access the CSBS Department Portal.
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 text-xs sm:text-sm px-4 py-3 rounded-lg flex items-start gap-2">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1">
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="eg. user@pesce.ac.in"
                className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center items-center py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none disabled:bg-primary-400 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow"
            >
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                'Sign In to Console'
              )}
            </button>
          </form>
        </div>

        {/* Seed Data Demo Box */}
        <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-slate-700">
            <InfoIcon className="text-slate-500 w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Demo User Credentials</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
            <button
              onClick={() => fillSeededCreds('admin@pesce.ac.in', 'Admin@123')}
              className="text-left p-2 rounded bg-white hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <strong>Super Admin:</strong><br />
              admin@pesce.ac.in / Admin@123
            </button>
            <button
              onClick={() => fillSeededCreds('geethanjali@pesce.ac.in', 'HOD@123')}
              className="text-left p-2 rounded bg-white hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <strong>HOD (Dr. Geethanjali):</strong><br />
              geethanjali@pesce.ac.in / HOD@123
            </button>
            <button
              onClick={() => fillSeededCreds('girisha@pesce.ac.in', 'Faculty@123')}
              className="text-left p-2 rounded bg-white hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <strong>Faculty (Dr. Girisha):</strong><br />
              girisha@pesce.ac.in / Faculty@123
            </button>
            <button
              onClick={() => fillSeededCreds('student@pesce.ac.in', 'Student@123')}
              className="text-left p-2 rounded bg-white hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <strong>Student (Monish):</strong><br />
              student@pesce.ac.in / Student@123
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
