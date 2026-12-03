import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function PartnerAuthPage() {
  const [mode, setMode] = useState('login'); // login | register
  const [mobile, setMobile] = useState('9000011111');
  const [otp, setOtp] = useState('123456');
  const [otpSent, setOtpSent] = useState(false);
  const [regForm, setRegForm] = useState({
    fullName: '', mobile: '', city: '', operatingArea: '', registrationNumber: '', upiId: '', gpsConsentGiven: true,
  });
  const [error, setError] = useState('');
  const { loginWithOtp, registerPartner } = useAuth();
  const navigate = useNavigate();

  const sendOtp = async () => {
    setError('');
    try {
      await api.post('/auth/partner/send-otp', { mobile });
      setOtpSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await loginWithOtp(mobile, otp);
      navigate('/partner');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await registerPartner(regForm);
      navigate('/partner');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#12243A] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-5">
        <div className="text-center">
          <h1 className="text-xl font-bold text-[#172B42]">eVijay <span className="text-[#16B8A6]">Ads</span> Partner</h1>
          <p className="text-xs text-[#718096]">Every Ride, A Moving Advertisement</p>
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1">
          <button onClick={() => setMode('login')} className={`flex-1 py-2 text-sm font-semibold rounded-md ${mode === 'login' ? 'bg-white shadow text-[#172B42]' : 'text-[#718096]'}`}>Login</button>
          <button onClick={() => setMode('register')} className={`flex-1 py-2 text-sm font-semibold rounded-md ${mode === 'register' ? 'bg-white shadow text-[#172B42]' : 'text-[#718096]'}`}>Register</button>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 text-xs text-[#E05252]">{error}</div>}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-3">
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
              <strong>Development OTP Mode:</strong> Use OTP <code>123456</code> for local testing.
            </div>
            <input required placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3 py-2.5 border border-[#E5EAF1] rounded-lg text-sm" />
            {!otpSent ? (
              <button type="button" onClick={sendOtp} className="w-full py-2.5 bg-[#12243A] text-white rounded-lg text-sm font-semibold">Send OTP</button>
            ) : (
              <>
                <input required placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full px-3 py-2.5 border border-[#E5EAF1] rounded-lg text-sm" />
                <button type="submit" className="w-full py-2.5 bg-[#16B8A6] text-white rounded-lg text-sm font-semibold">Verify &amp; Login</button>
              </>
            )}
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <input required placeholder="Full Name *" value={regForm.fullName} onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })} className="w-full px-3 py-2 border border-[#E5EAF1] rounded-lg text-sm" />
            <input required placeholder="Mobile Number *" value={regForm.mobile} onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })} className="w-full px-3 py-2 border border-[#E5EAF1] rounded-lg text-sm" />
            <input required placeholder="City *" value={regForm.city} onChange={(e) => setRegForm({ ...regForm, city: e.target.value })} className="w-full px-3 py-2 border border-[#E5EAF1] rounded-lg text-sm" />
            <input placeholder="Operating Area" value={regForm.operatingArea} onChange={(e) => setRegForm({ ...regForm, operatingArea: e.target.value })} className="w-full px-3 py-2 border border-[#E5EAF1] rounded-lg text-sm" />
            <input required placeholder="E-Rickshaw Reg. Number *" value={regForm.registrationNumber} onChange={(e) => setRegForm({ ...regForm, registrationNumber: e.target.value })} className="w-full px-3 py-2 border border-[#E5EAF1] rounded-lg text-sm" />
            <input placeholder="UPI ID (for payouts)" value={regForm.upiId} onChange={(e) => setRegForm({ ...regForm, upiId: e.target.value })} className="w-full px-3 py-2 border border-[#E5EAF1] rounded-lg text-sm" />
            <label className="flex items-center gap-2 text-xs text-[#718096]">
              <input type="checkbox" checked={regForm.gpsConsentGiven} onChange={(e) => setRegForm({ ...regForm, gpsConsentGiven: e.target.checked })} />
              I consent to GPS location sharing while using the app.
            </label>
            <button type="submit" className="w-full py-2.5 bg-[#16B8A6] text-white rounded-lg text-sm font-semibold">Submit Registration</button>
          </form>
        )}
      </div>
    </div>
  );
}

