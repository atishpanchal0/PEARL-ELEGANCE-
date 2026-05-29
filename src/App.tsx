import { useState, useEffect } from 'react';
import { Car, Search, Plus, Shield, Clock, HardDrive, UserCheck, LogOut, ShieldCheck, User, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vehicle, TabType, UserRole, UserSession } from './types';
import { INITIAL_VEHICLES } from './initialVehicles';
import SearchTab from './components/SearchTab';
import AddTab from './components/AddTab';
import Login from './components/Login';
import ChangePassword from './components/ChangePassword';
import PinManager from './components/PinManager';

const LOCAL_STORAGE_KEY = 'society_parking_vehicles_v1';
const SESSION_STORAGE_KEY = 'society_parking_session_v1';

export default function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('search');
  const [currentTime, setCurrentTime] = useState<string>('');
  
  // Authenticated User Session (Persisted in LocalStorage)
  const [session, setSession] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [prefillInfo, setPrefillInfo] = useState<{ name: string; mobile: string; flat: string } | null>(null);

  // 1. Load initial vehicles from localStorage or use initial presets
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Safeguard schema update: ensure all objects have a vehicleType
        const sanitized = parsed.map((v: any) => ({
          ...v,
          vehicleType: v.vehicleType || '4-Wheeler'
        }));
        setVehicles(sanitized);
      } catch (err) {
        console.error("Error reading vehicles from local storage, resetting to defaults", err);
        setVehicles(INITIAL_VEHICLES);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_VEHICLES));
      }
    } else {
      setVehicles(INITIAL_VEHICLES);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_VEHICLES));
    }
  }, []);

  // 2. Keep track of current system time for premium realism
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 3. Add new vehicle
  const handleAddVehicle = (newVehicle: Vehicle) => {
    const updated = [newVehicle, ...vehicles];
    setVehicles(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  // 4. Delete vehicle
  const handleDeleteVehicle = (carNum: string) => {
    const updated = vehicles.filter((v) => v.carNum !== carNum);
    setVehicles(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4 selection:bg-blue-100 selection:text-blue-900 font-sans">
      {/* Decorative background details */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-75 pointer-events-none" />

      {/* Main container */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 z-10 overflow-hidden relative">
        
        {/* Premium Glow Highlight */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

        {/* Header Section */}
        <header className="bg-slate-900 text-white p-5 text-center relative overflow-hidden">
          {/* Subtle overlay accent */}
          <div className="absolute -top-10 -right-10 w-28 h-28 bg-blue-500/10 rounded-full blur-xl" />
          <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-violet-500/10 rounded-full blur-xl" />

          {/* Core Branding */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-11 h-11 bg-gradient-to-tr from-blue-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 mb-2">
              <Car size={24} className="text-white animate-pulse" />
            </div>
            
            <p className="text-[11px] font-bold text-blue-400 uppercase tracking-widest font-display select-none">
              Society Portal
            </p>
            <h1 className="text-2xl font-black tracking-tight font-display bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-200">
              Pearl Elegance Parking
            </h1>
            <p className="text-slate-400 text-xs mt-1 font-medium select-none">
              Digital record register for society vehicles
            </p>
          </div>

          {/* Quick status counters */}
          <div className="relative z-10 flex items-center justify-between border-t border-slate-800/80 mt-4 pt-3 text-[11px] text-slate-400 font-mono">
            <span className="flex items-center">
              <Shield size={12} className="text-blue-500 mr-1" />
              <span>Secured DB</span>
            </span>
            <span>
              {currentTime && (
                <span className="flex items-center text-slate-300">
                  <Clock size={12} className="mr-1 text-slate-400" />
                  {currentTime}
                </span>
              )}
            </span>
          </div>
        </header>

        {/* Profile session indicator – header details when logged in */}
        {session && (
          <div className="bg-slate-50 border-b border-slate-150 px-4 py-2.5 flex items-center justify-between text-xs font-display flex-wrap gap-2">
            <div className="flex items-center space-x-2 text-slate-600">
              {session.role === 'admin' ? (
                <div className="flex items-center space-x-1.5 font-bold text-blue-700">
                  <ShieldCheck size={14} />
                  <span>Admin Console</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 font-bold text-indigo-700">
                  <User size={14} />
                  <span>Resident Portal ({session.flat})</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-1.5">
              {session.role === 'member' && (
                <button
                  onClick={() => setIsChangingPassword((prev) => !prev)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer border ${
                    isChangingPassword
                      ? 'bg-indigo-600 text-white border-indigo-650'
                      : 'text-indigo-600 hover:text-indigo-850 hover:bg-indigo-50/50 border-transparent hover:border-indigo-200'
                  }`}
                  title="Change your private unit login password / passcode"
                >
                  <KeyRound size={12} />
                  <span>{isChangingPassword ? 'Cancel' : 'Change PIN'}</span>
                </button>
              )}
              
              <button
                onClick={() => {
                  localStorage.removeItem(SESSION_STORAGE_KEY);
                  setSession(null);
                  setPrefillInfo(null);
                  setIsChangingPassword(false);
                  setActiveTab('search');
                }}
                className="text-[11px] font-bold text-rose-500 hover:text-rose-700 hover:bg-rose-50/50 active:bg-rose-50 border border-transparent hover:border-rose-200 px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
              >
                <LogOut size={12} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Workspace Container */}
        {!session ? (
          /* Login Workspace */
          <main className="bg-white min-h-[380px]">
            <Login
              onLoginSuccess={(newSession) => {
                localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
                setSession(newSession);
                setActiveTab('search');
              }}
            />
          </main>
        ) : (
          /* Authorized Workspace content */
          <>
            {/* Tab Switcher Interface – Admin Only */}
            {session.role === 'admin' ? (
              <div className="flex border-b border-slate-100 bg-slate-50/50 p-1">
                {/* Search Tab button */}
                <button
                  onClick={() => setActiveTab('search')}
                  className={`flex-1 py-2.5 text-center text-[11px] font-bold font-display rounded-lg transition-all duration-200 flex items-center justify-center space-x-1 cursor-pointer ${
                    activeTab === 'search'
                      ? 'bg-white text-blue-600 shadow-sm border border-slate-100'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
                  }`}
                >
                  <Search size={13} />
                  <span>Search Grid</span>
                </button>

                {/* Add Tab button */}
                <button
                  onClick={() => setActiveTab('add')}
                  className={`flex-1 py-2.5 text-center text-[11px] font-bold font-display rounded-lg transition-all duration-200 flex items-center justify-center space-x-1 cursor-pointer ${
                    activeTab === 'add'
                      ? 'bg-white text-blue-600 shadow-sm border border-slate-100'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
                  }`}
                >
                  <Plus size={13} />
                  <span>Add Vehicle</span>
                </button>

                {/* Resident PINs Tab button */}
                <button
                  onClick={() => setActiveTab('pins')}
                  className={`flex-1 py-2.5 text-center text-[11px] font-bold font-display rounded-lg transition-all duration-200 flex items-center justify-center space-x-1 cursor-pointer ${
                    activeTab === 'pins'
                      ? 'bg-white text-indigo-650 shadow-sm border border-slate-100'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
                  }`}
                >
                  <KeyRound size={13} />
                  <span>Resident PINs</span>
                </button>
              </div>
            ) : (
              /* Member Portal Info subheader */
              <div className="bg-indigo-50/40 border-b border-indigo-100/30 px-5 py-3 text-xs text-indigo-800 font-semibold font-display flex items-center justify-between select-none">
                <span>Access Profile: Registered Society Directory</span>
                <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">Read-Only View</span>
              </div>
            )}

            {/* Main Workspace */}
            <main className="p-5 min-h-[440px] bg-white">
              <AnimatePresence mode="wait">
                {isChangingPassword && session.role === 'member' && (
                  <motion.div
                    key="change-passcode-panel"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mb-5"
                  >
                    <ChangePassword
                      flatUnit={session.flat || ''}
                      onClose={() => setIsChangingPassword(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {/* 1. Member View OR Admin Search View */}
                {(session.role === 'member' || (session.role === 'admin' && activeTab === 'search')) && (
                  <motion.div
                    key="tab-search"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    <SearchTab
                      vehicles={vehicles}
                      onDeleteVehicle={handleDeleteVehicle}
                      isAdmin={session.role === 'admin'}
                      onAddAnotherVehicle={(data) => {
                        setPrefillInfo(data);
                        setActiveTab('add');
                      }}
                    />
                  </motion.div>
                )}

                {/* 2. Admin Add Tab */}
                {session.role === 'admin' && activeTab === 'add' && (
                  <motion.div
                    key="tab-add"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    <AddTab
                      vehicles={vehicles}
                      onAddVehicle={handleAddVehicle}
                      onSwitchToSearch={() => setActiveTab('search')}
                      prefillData={prefillInfo}
                      onClearPrefill={() => setPrefillInfo(null)}
                    />
                  </motion.div>
                )}

                {/* 3. Admin PIN Registry Tab */}
                {session.role === 'admin' && activeTab === 'pins' && (
                  <motion.div
                    key="tab-pins"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    <PinManager />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>
          </>
        )}

        {/* Footer & Telemetry Exclusion Info */}
        <footer className="bg-slate-900 border-t border-slate-800 px-5 py-4 text-center text-[10px] text-slate-400">
          <p className="font-semibold select-none flex items-center justify-center space-x-1 text-slate-300">
            <HardDrive size={11} className="text-blue-400" />
            <span>Pearl Elegance Cooperative Housing Society</span>
          </p>
          <p className="text-slate-500 mt-1.5 font-medium select-none tracking-wider uppercase text-[9px]">
            Designed by <span className="text-blue-400 font-bold">Atish Panchal</span>
          </p>
        </footer>
      </div>
    </div>
  );
}
