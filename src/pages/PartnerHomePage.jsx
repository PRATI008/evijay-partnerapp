import { useEffect, useState } from 'react';
import {
  Megaphone, Wallet, User, MapPin, LogOut, Navigation,
  CheckCircle2, Clock, IndianRupee, ShieldCheck, AlertTriangle
} from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function PartnerHomePage() {
  const [tab, setTab] = useState('ads');
  const [homeData, setHomeData] = useState(null);
  const [earningData, setEarningData] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [lastGpsTime, setLastGpsTime] = useState(null);
  const { logout } = useAuth();

  const loadData = async () => {
    const [hRes, eRes] = await Promise.all([
      api.get('/partner/portal/me'),
      api.get('/earning/portal/my-earnings'),
    ]);
    setHomeData(hRes.data.data);
    setEarningData(eRes.data.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleRequestAd = async () => {
    try {
      await api.post('/partner/portal/ad-request', {});
      Swal.fire('Request Sent!', 'Admin will assign a new advertisement to your E-Rickshaw soon.', 'success');
      loadData();
    } catch (err) {
      Swal.fire('Notice', err.response?.data?.message || 'Could not submit request', 'info');
    }
  };

  const shareGps = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) Swal.fire('Unsupported', 'Geolocation is not supported by your browser.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await api.post('/gps/location', {
          vehicleId: homeData?.vehicle?._id,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          timestamp: new Date().toISOString(),
        });
        setLastGpsTime(new Date().toLocaleTimeString());
        if (!silent) Swal.fire('Location Updated', 'Your live GPS location is now visible to Admin.', 'success');
      },
      () => {
        setTracking(false);
        if (!silent) Swal.fire('Permission Denied', 'Please allow location access in your browser settings.', 'error');
      }
    );
  };

  useEffect(() => {
    if (!tracking) return;
    shareGps(true);
    const id = setInterval(() => shareGps(true), 15000);
    return () => clearInterval(id);
  }, [tracking]);

  const activeAd = homeData?.activeAssignment;
  const partner = homeData?.partner;
  const vehicle = homeData?.vehicle;

  return (
    <div className="min-h-screen bg-[#F3F6F7] pb-24 max-w-md mx-auto border-x border-[#E1E8EA]">
      {/* Petrol Blue Mobile Header */}
      <header className="bg-[#123F4A] text-white px-4 py-4 sticky top-0 z-10 border-b border-[#0B2E38]">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#64CDB5]" />
              <h1 className="text-base font-semibold tracking-tight">eVijay <span className="text-[#64CDB5]">Ads</span></h1>
            </div>
            <p className="text-xs text-[#D8E0E3] mt-0.5">
              {partner?.fullName || 'Partner'} • <span className="font-mono text-white">{vehicle?.registrationNumber || 'No Vehicle'}</span>
            </p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
            partner?.approvalStatus === 'Approved' ? 'bg-[#398568]/25 text-[#E8EFE9]' : 'bg-[#C18B43]/25 text-[#D9C39B]'
          }`}>
            {partner?.approvalStatus || 'Pending'}
          </span>
        </div>
      </header>

      <main className="p-4 space-y-4">
        {partner?.approvalStatus === 'Pending' && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Account Pending Approval:</strong> Admin is verifying your details. You can start receiving ads once approved.
            </div>
          </div>
        )}

        {/* GPS Quick Control Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tracking ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{tracking ? 'GPS Tracking Active' : 'GPS Tracking Off'}</p>
              <p className="text-[11px] text-slate-500">
                {lastGpsTime ? `Last sent: ${lastGpsTime}` : 'Tap Start while driving'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setTracking(!tracking)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tracking
                ? 'bg-[#BC5D58]/10 text-[#BC5D58] border border-[#BC5D58]/25 hover:bg-[#BC5D58]/20'
                : 'bg-[#24564A] text-white hover:bg-[#173B35]'
            }`}
          >
            {tracking ? 'Stop GPS' : 'Start GPS'}
          </button>
        </div>

        {tab === 'ads' && (
          <div className="space-y-4">
            {activeAd ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="relative">
                  <img src={activeAd.creativeId?.imageUrl} alt="Current Ad" className="w-full h-48 object-cover bg-slate-100" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold shadow flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> RUNNING
                  </span>
                </div>
                <div className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{activeAd.clientId?.companyName}</h2>
                      <p className="text-sm text-slate-600">{activeAd.campaignId?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Daily Rate</p>
                      <p className="text-base font-bold text-[#0D9488]">₹{activeAd.partnerDailyRate}/day</p>
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 flex justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Start: {new Date(activeAd.startDate).toLocaleDateString()}</span>
                    <span>End: {new Date(activeAd.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-4 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
                  <Megaphone className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">No Active Advertisement</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Your E-Rickshaw currently has no Stepney cover ad. Tap below to request one from Admin.
                  </p>
                </div>
                <button
                  onClick={handleRequestAd}
                  className="w-full py-3.5 bg-[#DC2626] hover:bg-red-700 text-white font-bold rounded-xl text-sm shadow-sm transition-colors"
                >
                  I WANT AN AD
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">My Ad Requests</h3>
              {(homeData?.adRequests || []).length === 0 && (
                <p className="text-xs text-slate-400 py-2">No ad requests submitted yet.</p>
              )}
              {(homeData?.adRequests || []).map((r) => (
                <div key={r._id} className="flex items-center justify-between text-xs py-2 border-b last:border-0 border-slate-100">
                  <div>
                    <span className="font-mono font-semibold text-slate-800">{r.requestCode}</span>
                    <span className="text-slate-400 ml-2">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-teal-50 text-[#0D9488] font-semibold">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'earnings' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">This Month</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">₹{earningData?.summary?.monthlyEarnings || 0}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">Lifetime Earned</p>
                <p className="text-xl font-bold text-emerald-600 mt-1 tabular-nums">₹{earningData?.summary?.lifetimeEarnings || 0}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">Pending Payout</p>
                <p className="text-xl font-bold text-amber-600 mt-1 tabular-nums">₹{earningData?.summary?.pendingAmount || 0}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">Total Paid</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">₹{earningData?.summary?.paidAmount || 0}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Earnings History</h3>
              {(earningData?.earnings || []).length === 0 && (
                <p className="text-xs text-slate-400 py-2">No earnings recorded yet.</p>
              )}
              {(earningData?.earnings || []).map((e) => (
                <div key={e._id} className="flex items-center justify-between py-2 border-b last:border-0 border-slate-100 text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">{e.campaignId?.name || 'Campaign'}</p>
                    <p className="text-slate-400">{e.eligibleDays} days × ₹{e.dailyRate}/day</p>
                  </div>
                  <span className="font-bold text-emerald-600 flex items-center"><IndianRupee className="w-3 h-3" />{e.netAmount}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-12 h-12 rounded-full bg-[#0F172A] text-white flex items-center justify-center font-bold text-lg">
                {partner?.fullName?.charAt(0) || 'P'}
              </div>
              <div>
                <h2 className="font-bold text-slate-900">{partner?.fullName}</h2>
                <p className="text-xs text-slate-500 font-mono">{partner?.partnerCode}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <p className="flex justify-between"><span className="text-slate-500">Mobile</span><span className="font-medium">{partner?.mobile}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">City</span><span className="font-medium">{partner?.city}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Vehicle</span><span className="font-mono font-semibold">{vehicle?.registrationNumber}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">UPI ID</span><span className="font-medium">{partner?.bankDetails?.upiId || 'Not set'}</span></p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
              <span>Keep this screen open while driving for live foreground GPS updates.</span>
            </div>
            <button onClick={logout} className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        )}
      </main>

      {/* Clean Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-slate-200 flex justify-around py-2.5 z-20">
        {[
          { id: 'ads', label: 'My Ads', icon: Megaphone },
          { id: 'earnings', label: 'Earnings', icon: Wallet },
          { id: 'profile', label: 'Profile', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center text-xs px-4 py-1 rounded-lg transition-colors ${
                active ? 'text-[#0D9488] font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
