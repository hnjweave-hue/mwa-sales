 /**
 * MWA Sales CRM - Ready for StackBlitz Deployment
 * * SETUP INSTRUCTIONS FOR STACKBLITZ:
 * 1. Create a "React (Vite)" project.
 * 2. In the "Dependencies" section or terminal, install:
 * npm install firebase lucide-react
 * 3. Replace the contents of App.jsx with this code.
 */

import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithCustomToken, 
  signInAnonymously, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { 
  UserPlus, 
  Calendar, 
  PhoneCall, 
  Clock, 
  MessageSquare,
  Settings,
  Trash2,
  Plus,
  Edit2,
  ShieldCheck,
  Users,
  Briefcase,
  TrendingUp,
  Inbox,
  ChevronRight,
  BellRing,
  CalendarCheck,
  LogOut,
  UserCheck,
  Key,
  MapPin
} from 'lucide-react';

// --- HARDCODED FIREBASE CONFIG FOR EXTERNAL DEPLOYMENT ---
const firebaseConfig = {
  apiKey: "AIzaSyBsUka3SWIxc0Em4c2TCPvoLvDmJ_oPaZA",
  authDomain: "mnaha-wild-adventures.firebaseapp.com",
  projectId: "mnaha-wild-adventures",
  storageBucket: "mnaha-wild-adventures.firebasestorage.app",
  messagingSenderId: "620458774610",
  appId: "1:620458774610:web:4f668d15a0dec67a530f8b",
  measurementId: "G-VTKK8Q1Z5G"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'mwa-sales-crm-production'; 

const STATUS_OPTIONS = [
  { label: 'Lead Pool (Unclaimed)', value: 'Raw Lead', color: 'bg-slate-500' },
  { label: 'Inquiry / Contacted', value: 'Inquiry', color: 'bg-blue-500' },
  { label: 'Quote Sent', value: 'Quote Sent', color: 'bg-orange-500' },
  { label: 'Negotiation', value: 'Negotiation', color: 'bg-purple-500' },
  { label: 'Closed (Won)', value: 'Closed Won', color: 'bg-green-600' },
  { label: 'Lost / Cancelled', value: 'Lost', color: 'bg-red-500' }
];

const App = () => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null); 
  const [userName, setUserName] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginId, setLoginId] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState('pool'); 
  const [leads, setLeads] = useState([]);
  const [trips, setTrips] = useState(['Ruma National Park', 'Masai Mara Safari', 'Diani Beach']);
  const [team, setTeam] = useState([]);
  
  // Form States
  const [newStaff, setNewStaff] = useState({ id: '', name: '', role: 'sales' });
  const [newTripName, setNewTripName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    clientName: '',
    phone: '',
    trip: 'Ruma National Park',
    expectedAmount: '',
    status: 'Raw Lead',
    remarks: '',
    assignedTo: null,
    nextFollowUp: '', 
  });

  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) {
        console.error("Auth error:", error);
      } finally {
        setAuthLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !isAuthenticated) return;

    const leadsRef = collection(db, 'artifacts', appId, 'public', 'data', 'leads');
    const unsubscribeLeads = onSnapshot(leadsRef, (snapshot) => {
      const leadsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLeads(leadsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    }, (err) => console.error("Leads error", err));

    const tripsRef = collection(db, 'artifacts', appId, 'public', 'data', 'trips');
    const unsubscribeTrips = onSnapshot(tripsRef, (snapshot) => {
      if (!snapshot.empty) {
        const tripList = snapshot.docs.map(doc => doc.data().name);
        setTrips(tripList);
      }
    });

    const teamRef = collection(db, 'artifacts', appId, 'public', 'data', 'team');
    const unsubscribeTeam = onSnapshot(teamRef, (snapshot) => {
      setTeam(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeLeads();
      unsubscribeTrips();
      unsubscribeTeam();
    };
  }, [user, isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    const ADMIN_ID = "ADMIN2022MWA";

    if (loginId === ADMIN_ID) {
      setUserRole('admin');
      setUserName('Head Admin');
      setIsAuthenticated(true);
      return;
    }

    try {
      const staffDoc = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', loginId));
      if (staffDoc.exists()) {
        const data = staffDoc.data();
        setUserRole(data.role);
        setUserName(data.name);
        setIsAuthenticated(true);
      } else {
        setLoginError('Invalid Login ID. Access Denied.');
      }
    } catch (err) {
      setLoginError('Connection Error');
    }
  };

  const createStaff = async (e) => {
    e.preventDefault();
    if (!newStaff.id || !newStaff.name) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', newStaff.id.toUpperCase()), {
        ...newStaff,
        id: newStaff.id.toUpperCase()
      });
      setNewStaff({ id: '', name: '', role: 'sales' });
    } catch (err) { console.error(err); }
  };

  const addTrip = async (e) => {
    e.preventDefault();
    if (!newTripName.trim()) return;
    try {
      const tripId = newTripName.toLowerCase().replace(/\s+/g, '-');
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'trips', tripId), {
        name: newTripName.trim(),
        createdAt: new Date().toISOString()
      });
      setNewTripName('');
    } catch (err) { console.error(err); }
  };

  const downloadCalendarFile = (lead) => {
    if (!lead.nextFollowUp) return;
    const date = new Date(lead.nextFollowUp);
    const formatDate = (d) => d.toISOString().replace(/-|:|\.\d+/g, "");
    const startTime = formatDate(date);
    const endTime = formatDate(new Date(date.getTime() + 30 * 60000));

    const icsContent = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT",
      `SUMMARY:MWA Follow-up: ${lead.clientName}`,
      `DTSTART:${startTime}`, `DTEND:${endTime}`,
      `DESCRIPTION:Client: ${lead.clientName}\\nTrip: ${lead.trip}\\nPhone: ${lead.phone}`,
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `mwa-${lead.clientName}.ics`;
    link.click();
  };

  const handleClaimLead = async (leadId) => {
    if (!user) return;
    const leadDoc = doc(db, 'artifacts', appId, 'public', 'data', 'leads', leadId);
    try {
      await updateDoc(leadDoc, {
        status: 'Inquiry',
        assignedTo: loginId,
        assignedName: userName,
        assignedAt: new Date().toISOString()
      });
      setView('dashboard');
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const leadsRef = collection(db, 'artifacts', appId, 'public', 'data', 'leads');
    try {
      const payload = { ...formData, updatedAt: new Date().toISOString() };
      if (editingId) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leads', editingId), payload);
        setEditingId(null);
      } else {
        await addDoc(leadsRef, {
          ...payload,
          createdAt: new Date().toISOString(),
          createdBy: loginId,
          assignedTo: formData.status === 'Raw Lead' ? null : loginId,
          assignedName: formData.status === 'Raw Lead' ? null : userName
        });
      }
      resetForm();
      setView(userRole === 'admin' ? 'pool' : 'dashboard');
    } catch (err) { console.error(err); }
  };

  const resetForm = () => {
    setFormData({
      clientName: '', phone: '', trip: trips[0] || 'Ruma National Park',
      expectedAmount: '', status: 'Raw Lead', remarks: '',
      assignedTo: null, nextFollowUp: ''
    });
    setEditingId(null);
  };

  const poolLeads = leads.filter(l => l.status === 'Raw Lead' && !l.assignedTo);
  const myLeads = leads.filter(l => l.assignedTo === loginId);
  const today = new Date().toISOString().split('T')[0];
  const urgentFollowUps = myLeads.filter(l => l.nextFollowUp && l.nextFollowUp.split('T')[0] <= today && l.status !== 'Closed Won' && l.status !== 'Lost');

  if (authLoading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center"><div className="w-12 h-12 border-4 border-t-blue-500 rounded-full animate-spin"></div></div>;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-[3rem] p-10 shadow-2xl text-center">
          <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl rotate-3">
            <ShieldCheck size={36} className="text-white -rotate-3" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter mb-2">MWA Portal</h1>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[4px] mb-8">Internal CRM Entry</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              placeholder="Enter Access Key" 
              className="w-full px-6 py-5 rounded-3xl bg-slate-50 border border-slate-100 text-center font-bold text-lg focus:ring-4 focus:ring-blue-50 transition-all outline-none"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value.toUpperCase())}
            />
            {loginError && <p className="text-red-500 text-xs font-bold">{loginError}</p>}
            <button className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black uppercase text-sm tracking-widest hover:bg-slate-800 transition-all shadow-xl">Sign In</button>
          </form>
          <p className="mt-8 text-[9px] text-slate-300 font-bold uppercase tracking-widest">Authorized Staff Only</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-40 text-slate-900">
      <header className="bg-slate-900 text-white p-6 sticky top-0 z-30 shadow-xl rounded-b-[2.5rem]">
        <div className="flex justify-between items-center max-w-2xl mx-auto">
          <div>
            <h1 className="text-xl font-black tracking-tighter leading-none">MWA {userRole?.toUpperCase()}</h1>
            <p className="text-[10px] text-blue-400 font-bold mt-1 uppercase tracking-wider">{userName}</p>
          </div>
          <div className="flex gap-2">
            {userRole === 'admin' && (
              <button onClick={() => setView('settings')} className={`p-3 rounded-2xl transition-all ${view === 'settings' ? 'bg-blue-600 shadow-lg shadow-blue-500/30' : 'bg-white/5'}`}>
                <Settings size={20} />
              </button>
            )}
            <button onClick={() => setIsAuthenticated(false)} className="p-3 bg-red-500/10 text-red-400 rounded-2xl border border-red-500/20">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 pt-8">
        {view === 'dashboard' && (
          <div className="space-y-6">
            <h2 className="text-xs font-black uppercase tracking-[3px] text-slate-400 flex items-center gap-3 ml-2">
               <Briefcase size={16} className="text-blue-500"/> My Active Portfolio ({myLeads.length})
            </h2>
            {urgentFollowUps.length > 0 && (
              <div className="bg-orange-500 p-6 rounded-[2.5rem] text-white flex items-center gap-4 shadow-xl shadow-orange-200">
                <BellRing className="animate-pulse" />
                <div>
                  <p className="text-xs font-black uppercase tracking-widest">Urgent Calls</p>
                  <p className="text-sm font-bold">{urgentFollowUps.length} follow-ups pending today</p>
                </div>
              </div>
            )}
            <div className="grid gap-4">
              {myLeads.map(lead => (
                <div key={lead.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
                   <div className="flex justify-between mb-4">
                     <div>
                       <h3 className="font-black text-lg">{lead.clientName}</h3>
                       <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-black uppercase">{lead.trip}</span>
                     </div>
                     <button onClick={() => downloadCalendarFile(lead)} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 transition-all">
                       <CalendarCheck size={20} />
                     </button>
                   </div>
                   <div className="flex gap-2 mb-4">
                     <div className="flex-1 bg-slate-50 p-3 rounded-2xl text-xs font-bold flex items-center gap-2 truncate"><PhoneCall size={14}/> {lead.phone}</div>
                     <div className="flex-1 bg-slate-50 p-3 rounded-2xl text-xs font-black flex items-center gap-2 text-blue-600">KES {Number(lead.expectedAmount).toLocaleString()}</div>
                   </div>
                   <div className="flex gap-2">
                     <button onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\D/g,'')}`, '_blank')} className="flex-1 py-4 bg-green-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest">WhatsApp</button>
                     <button onClick={() => { setEditingId(lead.id); setFormData(lead); setView('add'); }} className="px-6 py-4 bg-slate-900 text-white rounded-2xl"><Edit2 size={16}/></button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'pool' && (
          <div className="space-y-6">
            <h2 className="text-xs font-black uppercase tracking-[3px] text-slate-400 flex items-center gap-3 ml-2">
               <Inbox size={16} className="text-blue-500"/> Global Lead Pool ({poolLeads.length})
            </h2>
            <div className="grid gap-4">
              {poolLeads.map(lead => (
                <div key={lead.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
                   <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-black text-xl">{lead.clientName}</h3>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{lead.trip}</p>
                      </div>
                      <p className="text-blue-600 font-black text-sm">KES {Number(lead.expectedAmount).toLocaleString()}</p>
                   </div>
                   <button onClick={() => handleClaimLead(lead.id)} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-blue-100">Claim Client</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'add' && (
          <div className="bg-white p-8 rounded-[3.5rem] shadow-xl">
             <h2 className="text-xl font-black mb-6 flex items-center gap-3">
               {editingId ? <Edit2 size={24} className="text-blue-600"/> : <Plus size={24} className="text-blue-600"/>}
               {editingId ? 'Update Lead' : 'Create New Lead'}
             </h2>
             <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Client Name" className="p-4 bg-slate-50 rounded-2xl font-bold" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} required />
                  <input type="tel" placeholder="Phone" className="p-4 bg-slate-50 rounded-2xl font-bold" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <select className="p-4 bg-slate-50 rounded-2xl font-bold" value={formData.trip} onChange={e => setFormData({...formData, trip: e.target.value})}>
                     {trips.map(t => <option key={t} value={t}>{t}</option>)}
                   </select>
                   <input type="number" placeholder="KES Value" className="p-4 bg-slate-50 rounded-2xl font-bold" value={formData.expectedAmount} onChange={e => setFormData({...formData, expectedAmount: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase ml-2 text-slate-400">Next Follow-up Reminder</label>
                  <input type="datetime-local" className="w-full p-4 bg-slate-50 rounded-2xl font-bold" value={formData.nextFollowUp} onChange={e => setFormData({...formData, nextFollowUp: e.target.value})} />
                </div>
                <select className="w-full p-4 bg-slate-900 text-white rounded-2xl font-bold" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                   {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                <textarea placeholder="Remarks / History..." className="w-full p-4 bg-slate-50 rounded-2xl font-medium h-32" value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} />
                <button className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl">Submit Entry</button>
             </form>
          </div>
        )}

        {view === 'settings' && userRole === 'admin' && (
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-[3rem] shadow-lg border border-slate-100">
               <h2 className="text-xl font-black mb-6 flex items-center gap-3"><MapPin className="text-blue-600"/> Destinations</h2>
               <form onSubmit={addTrip} className="flex gap-2 mb-6">
                  <input placeholder="New Destination..." className="flex-1 p-4 bg-slate-50 rounded-2xl font-bold" value={newTripName} onChange={e => setNewTripName(e.target.value)} />
                  <button className="px-6 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">Add</button>
               </form>
               <div className="flex flex-wrap gap-2">
                 {trips.map(trip => (
                   <div key={trip} className="flex items-center gap-2 bg-slate-50 pl-4 pr-2 py-2 rounded-2xl border border-slate-100">
                     <span className="text-xs font-black uppercase tracking-tighter text-slate-600">{trip}</span>
                     <button onClick={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'trips', trip.toLowerCase().replace(/\s+/g, '-')))} className="p-1.5 text-slate-300 hover:text-red-500">
                       <Trash2 size={14} />
                     </button>
                   </div>
                 ))}
               </div>
            </div>

            <div className="bg-white p-8 rounded-[3rem] shadow-lg border border-slate-100">
              <h2 className="text-xl font-black mb-6 flex items-center gap-3"><Users className="text-blue-600"/> Team Keys</h2>
              <form onSubmit={createStaff} className="grid grid-cols-1 gap-3 mb-6">
                 <input placeholder="Staff Name" className="p-4 bg-slate-50 rounded-2xl font-bold text-sm" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
                 <div className="flex gap-2">
                   <input placeholder="Login Key (e.g. MIKE01)" className="flex-1 p-4 bg-slate-50 rounded-2xl font-black text-sm uppercase" value={newStaff.id} onChange={e => setNewStaff({...newStaff, id: e.target.value})} />
                   <button className="px-8 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">Register</button>
                 </div>
              </form>
              <div className="space-y-2">
                {team.map(member => (
                  <div key={member.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="font-black text-sm">{member.name}</p>
                      <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Key: {member.id}</p>
                    </div>
                    <button onClick={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', member.id))} className="p-2 text-red-400"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 w-full bg-white/80 backdrop-blur-2xl border-t border-slate-100 flex justify-around p-6 z-40 h-28 items-center rounded-t-[3rem] shadow-2xl">
        <button onClick={() => setView('pool')} className={`flex flex-col items-center transition-all ${view === 'pool' ? 'text-blue-600 scale-110' : 'text-slate-300'}`}>
          <Inbox size={26} />
          <span className="text-[8px] font-black uppercase mt-1 tracking-widest">Pool</span>
        </button>

        <button onClick={() => { resetForm(); setView('add'); }} className="bg-slate-900 text-white w-16 h-16 rounded-3xl -mt-20 border-8 border-slate-50 shadow-2xl flex items-center justify-center transform active:scale-90 transition-all">
          <Plus size={28} strokeWidth={3} />
        </button>

        <button onClick={() => setView('dashboard')} className={`flex flex-col items-center transition-all ${view === 'dashboard' ? 'text-blue-600 scale-110' : 'text-slate-300'}`}>
          <div className="relative">
            <Briefcase size={26} />
            {urgentFollowUps.length > 0 && <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white animate-bounce"></div>}
          </div>
          <span className="text-[8px] font-black uppercase mt-1 tracking-widest">My Work</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
