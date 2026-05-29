import { useState, FormEvent } from 'react';
import { Lock, CheckCircle, ShieldAlert, KeyRound, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';

interface ChangePasswordProps {
  flatUnit: string;
  onClose: () => void;
}

export default function ChangePassword({ flatUnit, onClose }: ChangePasswordProps) {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  
  // Show/hide passcode toggles
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  
  // Alert messaging
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // 1. Fetch current passcode from localStorage
    const savedPasscodes = localStorage.getItem('society_parking_member_passcodes_v1');
    const passcodesMap = savedPasscodes ? JSON.parse(savedPasscodes) : {};
    const correctCurrentPasscode = passcodesMap[flatUnit] || 'member123';

    // 2. Validate current passcode
    if (currentPass.trim() !== correctCurrentPasscode) {
      setErrorMsg('The Current Member Private Key/PIN is incorrect!');
      return;
    }

    // 3. Check if new passcode is empty
    if (!newPass.trim()) {
      setErrorMsg('New PIN cannot be empty!');
      return;
    }

    if (newPass.length < 4) {
      setErrorMsg('For security, the new PIN must be at least 4 characters/digits long.');
      return;
    }

    // 4. Validate matching confirm passcode
    if (newPass !== confirmPass) {
      setErrorMsg('New passcode and confirm passcode do not match!');
      return;
    }

    // 5. Save the new passcode
    passcodesMap[flatUnit] = newPass.trim();
    localStorage.setItem('society_parking_member_passcodes_v1', JSON.stringify(passcodesMap));

    // 6. Report success
    setSuccessMsg(`Passcode updated successfully for Unit ${flatUnit}!`);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');

    // Automatically trigger close callback after some delay to let user see success
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  return (
    <div className="bg-gradient-to-b from-indigo-50/50 to-white border border-indigo-100 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-indigo-50 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700">
            <KeyRound size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 font-display">Update Security Passcode</h3>
            <p className="text-[10px] text-slate-405 font-medium">Flat Unit {flatUnit}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          type="button"
          className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-all font-mono cursor-pointer bg-slate-50 hover:bg-slate-100 border border-slate-200/50 px-2.5 py-1 rounded-md"
        >
          Cancel
        </button>
      </div>

      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rose-50 border border-rose-200/60 rounded-xl p-3 text-xs text-rose-700 flex items-start space-x-2"
        >
          <ShieldAlert size={14} className="shrink-0 mt-0.5 text-rose-500" />
          <span className="font-semibold">{errorMsg}</span>
        </motion.div>
      )}

      {successMsg && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200/60 rounded-xl p-3 text-xs text-emerald-700 flex items-start space-x-2 animate-pulse"
        >
          <CheckCircle size={14} className="shrink-0 mt-0.5 text-emerald-500" />
          <span className="font-semibold">{successMsg}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Current Password Field */}
        <div>
          <label className="block text-slate-600 text-[11px] font-bold mb-1">
            Current Passcode/PIN
          </label>
          <div className="relative">
            <input
              type={showCurrent ? 'text' : 'password'}
              required
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              placeholder="e.g. member123"
              className="w-full pl-3.5 pr-10 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs transition-all placeholder:text-slate-300"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        {/* New Password Field */}
        <div>
          <label className="block text-slate-600 text-[11px] font-bold mb-1">
            New Private Passcode / PIN
          </label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              required
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Set new custom secure passcode"
              className="w-full pl-3.5 pr-10 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs transition-all placeholder:text-slate-300"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          <p className="text-[9.5px] text-slate-400 mt-1 select-none">
            Min 4 characters. Keep it secure and memorize this PIN.
          </p>
        </div>

        {/* Confirm Password Field */}
        <div>
          <label className="block text-slate-600 text-[11px] font-bold mb-1">
            Confirm New Passcode / PIN
          </label>
          <input
            type="password"
            required
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            placeholder="Confirm new passcode"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-xs transition-all placeholder:text-slate-300"
          />
        </div>

        {/* Action Button */}
        <button
          type="submit"
          className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all shadow-md shadow-indigo-600/10 cursor-pointer flex items-center justify-center space-x-1.5"
        >
          <CheckCircle size={13} />
          <span>Save Secure PIN</span>
        </button>
      </form>
    </div>
  );
}
