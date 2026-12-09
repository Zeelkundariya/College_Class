import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) { if (isAdmin) { logout(); } else { navigate('/dashboard'); } }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Please enter all fields'); return; }
    setError(''); setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);
    if (result.success) {
      if (result.user.role !== 'student') { logout(); setError('Access denied. Admins must log in through the Admin Portal.'); }
    } else { setError(result.message); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: '#0f0f1a' }}>
      {/* Absolute top-left logo */}
      <div className="absolute top-6 left-6 md:top-8 md:left-8 z-20">
        <img src="/codinggita-logo.svg" alt="CodingGita" className="h-8 md:h-10 w-auto" />
      </div>

      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] opacity-25 rounded-full"
          style={{ background: 'radial-gradient(circle, #5d21d1, transparent)', transform: 'translate(-30%, -30%)' }} />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] opacity-15 rounded-full"
          style={{ background: 'radial-gradient(circle, #f9ca3a, transparent)', transform: 'translate(30%, 30%)' }} />
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] opacity-5 rounded-full"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)', transform: 'translate(-50%,-50%)' }} />
      </div>

      <div className="w-full max-w-[420px] z-10 cg-fade-in mt-12 md:mt-0">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>Student Portal</h1>
          <p className="text-sm mt-1.5 font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>Sign in to access classroom seat booking</p>
        </div>

        <div className="rounded-3xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)' }}>
          {/* Gold top bar */}
          <div className="h-1" style={{ background: 'linear-gradient(90deg, #f9ca3a, #f5a623, #f9ca3a)' }} />

          <div className="p-8">
            {error && (
              <div className="mb-5 p-4 rounded-2xl flex items-center gap-3 text-sm font-semibold cg-fade-in"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                <AlertCircle className="w-5 h-5 shrink-0" style={{ color: '#ef4444' }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div className="space-y-1.5">
                <label className="section-label block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#f9ca3a' }} />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="cg-input" placeholder="Enter your Gmail" required />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="section-label block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#f9ca3a' }} />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    className="cg-input" placeholder="Enter your password" required />
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="cg-btn-gold w-full py-3.5 rounded-2xl mt-2 text-base">
                {isLoading
                  ? <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>
                }
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
