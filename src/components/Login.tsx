import { useState, useMemo, FormEvent } from 'react';
import { ShieldAlert, KeyRound, User, Lock, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { UserSession } from '../types';

interface LoginProps {
  onLoginSuccess: (session: UserSession) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [activeTab, setActiveTab] = useState<'member' | 'admin'>('member');
  
  // Member Form State
  const [memberBlock, setMemberBlock] = useState<'A' | 'B' | 'C'>('A');
  const [selectedFlatNo, setSelectedFlatNo] = useState('101');
  const [memberPasscode, setMemberPasscode] = useState('');
  
  // Admin Form State
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminPassword, setAdminPassword] = useState('');
  
  // Error handling & Forgot PIN dynamic assistance pointers
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [forgotStatusMsg, setForgotStatusMsg] = useState<string | null>(null);

  // Generate all flat numbers (combined Floor + Flat No, e.g. 101, 102, ..., 707)
  const validFlats = useMemo(() => {
    const list: string[] = [];
    const maxSuffix = memberBlock === 'A' ? 6 : 7;
    for (let floor = 1; floor <= 7; floor++) {
      for (let suffix = 1; suffix <= maxSuffix; suffix++) {
        list.push(`${floor}0${suffix}`);
      }
    }
    return list;
  }, [memberBlock]);

  // Derived selected Flat string
  const selectedFlatStr = useMemo(() => {
    return `${memberBlock}-${selectedFlatNo}`;
  }, [memberBlock, selectedFlatNo]);

  // Handle Member Login Submit
  const handleMemberSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    
    // Retrieve custom passcodes from localStorage or default
    const savedPasscodes = localStorage.getItem('society_parking_member_passcodes_v1');
    const passcodesMap = savedPasscodes ? JSON.parse(savedPasscodes) : {};
    const correctPasscode = passcodesMap[selectedFlatStr] || 'member123';
    
    if (memberPasscode.trim() === correctPasscode) {
      onLoginSuccess({
        role: 'member',
        flat: selectedFlatStr
      });
    } else {
      setErrorMsg(`Invalid Member Passcode for flat ${selectedFlatStr}! Change it in Portal or use: ${correctPasscode === 'member123' ? 'member123' : '(custom PIN)'}`);
    }
  };

  // Handle Admin Login Submit
  const handleAdminSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    
    // Admin password is admin123
    if (adminUsername.trim() === 'admin' && adminPassword === 'admin123') {
      onLoginSuccess({
        role: 'admin'
      });
    } else {
      setErrorMsg('Incorrect Administrator credentials! Use: admin / admin123');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Upper Logo Panel inside login */}
      <div className="flex flex-col items-center text-center pb-2">
        <div className="w-12 h-12 bg-gradient-to-tr from-slate-800 to-indigo-900 rounded-2xl flex items-center justify-center shadow-md mb-2 border border-slate-700/30">
          <KeyRound size={22} className="text-blue-400 animate-pulse" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-850 tracking-tight font-display">
          Society Secure Login
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
          Authorized access portal. Please select your terminal role to enter Pearl Elegance records.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="flex bg-slate-100 rounded-xl p-1 border border-slate-200/50">
        <button
          type="button"
          onClick={() => {
            setActiveTab('member');
            setErrorMsg(null);
          }}
          className={`flex-1 py-2.5 text-xs font-bold font-display rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
            activeTab === 'member'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <User size={13} className={activeTab === 'member' ? 'text-blue-600' : ''} />
          <span>Resident Member ({140} Flats)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('admin');
            setErrorMsg(null);
          }}
          className={`flex-1 py-2.5 text-xs font-bold font-display rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
            activeTab === 'admin'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Lock size={13} className={activeTab === 'admin' ? 'text-blue-600' : ''} />
          <span>Admin Portal</span>
        </button>
      </div>

      {/* Security Alerts / Error messaging */}
      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rose-50 border border-rose-200/80 rounded-xl p-3 text-xs text-rose-700 flex items-start space-x-2"
        >
          <ShieldAlert size={14} className="shrink-0 mt-0.5 text-rose-500" />
          <span className="font-semibold">{errorMsg}</span>
        </motion.div>
      )}

      {forgotStatusMsg && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-3 text-xs text-emerald-800 flex items-start space-x-2"
        >
          <ShieldCheck size={14} className="shrink-0 mt-0.5 text-emerald-555 font-bold" />
          <span className="font-semibold">{forgotStatusMsg}</span>
        </motion.div>
      )}

      {/* TAB CONTENT: Member Login */}
      {activeTab === 'member' ? (
        <form onSubmit={handleMemberSubmit} className="space-y-4">
          <div className="space-y-3.5">
            {/* Flat Selector Grid */}
            <div>
              <label className="block text-slate-700 text-xs font-bold mb-1.5">
                Select Your Flat / Apartment <span className="text-red-500">*</span>
              </label>
              
              <div className="grid grid-cols-3 gap-2.5">
                {/* Block */}
                <div className="col-span-1">
                  <span className="text-[9px] font-semibold text-slate-400 block mb-1 uppercase tracking-wider">Block</span>
                  <select
                    value={memberBlock}
                    onChange={(e) => {
                      const newBlock = e.target.value as 'A' | 'B' | 'C';
                      setMemberBlock(newBlock);
                      setSelectedFlatNo('101'); // reset to 101 for safety when block changes
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
                  >
                    <option value="A">Block A</option>
                    <option value="B">Block B</option>
                    <option value="C">Block C</option>
                  </select>
                </div>

                {/* Combined Flat Number */}
                <div className="col-span-2">
                  <span className="text-[9px] font-semibold text-slate-400 block mb-1 uppercase tracking-wider">Flat Number</span>
                  <select
                    value={selectedFlatNo}
                    onChange={(e) => setSelectedFlatNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-xs font-bold text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
                  >
                    {validFlats.map((fn) => (
                      <option key={fn} value={fn}>
                        {fn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Verified Flat indicator text */}
              <p className="text-[10.5px] mt-2 text-indigo-600 bg-indigo-50/50 border border-indigo-100/30 px-2.5 py-1.5 rounded-lg inline-block font-mono font-bold select-none">
                Target Apartment Unit: {selectedFlatStr}
              </p>
            </div>

            {/* Member security passcode */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="memberPass" className="block text-slate-700 text-xs font-bold">
                  Member Private Key / PIN <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotHelp((prev) => !prev);
                    setForgotStatusMsg(null);
                  }}
                  className="text-[10.5px] text-indigo-600 hover:text-indigo-800 font-bold transition-colors cursor-pointer hover:underline"
                >
                  Forgot PIN?
                </button>
              </div>
              <input
                id="memberPass"
                type="password"
                required
                value={memberPasscode}
                onChange={(e) => setMemberPasscode(e.target.value)}
                placeholder="Enter member access PIN"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono text-xs transition-all placeholder:text-slate-350"
              />
            </div>

            {/* Forgotten passcode instruction dialog */}
            {showForgotHelp && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-indigo-50/70 border border-indigo-100/50 rounded-xl p-3.5 space-y-2.5 text-xs text-indigo-950"
              >
                <div className="flex items-center space-x-1.5 font-bold text-indigo-900">
                  <KeyRound size={13} className="text-indigo-600" />
                  <span>Administrative PIN Retrieval</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium font-sans">
                  Forgotten or lost passcodes can only be recovered or changed directly by a <strong>Society Administrator</strong>. 
                </p>
                <ol className="list-decimal pl-4 text-[10.5px] text-slate-500 space-y-1 leading-relaxed font-sans font-medium">
                  <li>Approach the Authorized Admin Desk.</li>
                  <li>Request them to inspect or reset Flat <strong>{selectedFlatStr}</strong>.</li>
                  <li>Admins can view and reset this instantly in the <strong>Resident PINs</strong> panel in their view.</li>
                </ol>
                <div className="border-t border-indigo-200/40 pt-2 flex items-center justify-between flex-wrap gap-2 text-[10px] font-sans">
                  <span className="font-bold text-indigo-600/80 font-sans">Sandbox Assist Bypass:</span>
                  <button
                    type="button"
                    onClick={() => {
                      const saved = localStorage.getItem('society_parking_member_passcodes_v1');
                      const passcodes = saved ? JSON.parse(saved) : {};
                      delete passcodes[selectedFlatStr];
                      localStorage.setItem('society_parking_member_passcodes_v1', JSON.stringify(passcodes));
                      setMemberPasscode('member123');
                      setShowForgotHelp(false);
                      setErrorMsg(null);
                      setForgotStatusMsg(`Successfully reset PIN for ${selectedFlatStr} to default "member123" via local sandbox bypass.`);
                    }}
                    className="bg-white border border-indigo-200 hover:bg-slate-50 px-2 py-1 text-[9.5px] rounded-md font-extrabold text-indigo-700 transition-all cursor-pointer shadow-sm active:scale-95"
                    title="Pre-reset PIN of this unit for sandbox testing verification"
                  >
                    Quick Reset {selectedFlatStr}
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          <button
            type="submit"
            className="w-full mt-4 bg-slate-900 hover:bg-indigo-950 active:bg-slate-950 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer border border-slate-800"
          >
            <span>Access Member Directory</span>
            <ArrowRight size={14} />
          </button>
        </form>
      ) : (
        /* TAB CONTENT: Admin Login */
        <form onSubmit={handleAdminSubmit} className="space-y-4">
          <div className="space-y-3.5">
            {/* Admin User ID */}
            <div>
              <label htmlFor="adminUser" className="block text-slate-700 text-xs font-bold mb-1.5">
                Administrator Identifier <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-slate-400">
                  <User size={14} />
                </span>
                <input
                  id="adminUser"
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="e.g. admin"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-medium text-xs text-slate-800 transition-all"
                />
              </div>
            </div>

            {/* Admin Password */}
            <div>
              <label htmlFor="adminPass" className="block text-slate-700 text-xs font-bold mb-1.5">
                Private Admin Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-slate-400">
                  <Lock size={14} />
                </span>
                <input
                  id="adminPass"
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono text-xs text-slate-800 transition-all placeholder:text-slate-300"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Decrypt Admin Console</span>
            <Lock size={13} />
          </button>
        </form>
      )}

      {/* Demo Credentials Box */}
      <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 text-[11px] text-slate-500 space-y-1.5">
        <p className="font-bold text-slate-700 flex items-center">
          <HelpCircle size={13} className="text-indigo-500 mr-1 shrink-0" />
          <span>Authorization Guide (For Reviewers):</span>
        </p>
        <div className="font-mono text-[10px] space-y-1 bg-white p-2 rounded border border-slate-100">
          <div>
            <span className="text-indigo-600 font-bold">140 Member Units:</span>
            <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[9.5px]">
              <li>A-101 to A-106 up to 7th floor</li>
              <li>B-101 to B-107 up to 7th floor</li>
              <li>C-101 to C-107 up to 7th floor</li>
            </ul>
          </div>
          <div className="border-t border-slate-100 pt-1 mt-1">
            <span className="text-indigo-600 font-bold">Member PIN: </span>
            <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-700 font-extrabold">member123</code>
          </div>
          <div>
            <span className="text-blue-600 font-bold">Admin ID:</span> <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700 font-extrabold">admin</code>
            <br />
            <span className="text-blue-600 font-bold">Admin Pass:</span> <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700 font-extrabold">admin123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
