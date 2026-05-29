import { useState, FormEvent, ChangeEvent, useEffect } from 'react';
import { Save, Plus, ShieldCheck, CheckCircle2, AlertCircle, Car, Bike, UserPlus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vehicle } from '../types';

interface AddTabProps {
  vehicles: Vehicle[];
  onAddVehicle: (newVehicle: Vehicle) => void;
  onSwitchToSearch: () => void;
  prefillData?: { name: string; mobile: string; flat: string } | null;
  onClearPrefill?: () => void;
}

export default function AddTab({ vehicles, onAddVehicle, onSwitchToSearch, prefillData, onClearPrefill }: AddTabProps) {
  const [carNum, setCarNum] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [flat, setFlat] = useState('');
  const [vehicleType, setVehicleType] = useState<'2-Wheeler' | '4-Wheeler'>('4-Wheeler');

  // Status message controls
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Synchronize prefill inputs if matching resident is selected
  useEffect(() => {
    if (prefillData) {
      setName(prefillData.name);
      setMobile(prefillData.mobile);
      setFlat(prefillData.flat);
    }
  }, [prefillData]);

  // Handle resetting prefill data to register a new/fresh owner
  const handleResetOwnerFields = () => {
    setName('');
    setMobile('');
    setFlat('');
    if (onClearPrefill) {
      onClearPrefill();
    }
  };

  // Form submit handler
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    // Clean inputs
    const cleanCarNum = carNum.replace(/\s+/g, '').toUpperCase();
    const cleanName = name.trim();
    const cleanMobile = mobile.trim();
    const cleanFlat = flat.trim().toUpperCase();

    // Basic Validations
    if (!cleanCarNum || !cleanName || !cleanMobile || !cleanFlat) {
      setErrorMsg("Please fill in all fields carefully!");
      return;
    }

    if (cleanMobile.length !== 10 || isNaN(Number(cleanMobile))) {
      setErrorMsg("Please enter a valid 10-digit mobile number!");
      return;
    }

    // Check duplicate
    const exists = vehicles.some(v => v.carNum === cleanCarNum);
    if (exists) {
      setErrorMsg("This vehicle number is already registered in the system!");
      return;
    }

    // Success - add vehicle
    const newVehicle: Vehicle = {
      carNum: cleanCarNum,
      name: cleanName,
      mobile: cleanMobile,
      flat: cleanFlat,
      vehicleType,
      timestamp: Date.now()
    };

    onAddVehicle(newVehicle);
    setSuccessMsg(true);

    // Reset Form
    setCarNum('');
    setName('');
    setMobile('');
    setFlat('');
    setVehicleType('4-Wheeler');

    // Reset prefil if passed
    if (onClearPrefill) {
      onClearPrefill();
    }

    // Switch tab after 1.8s
    setTimeout(() => {
      setSuccessMsg(false);
      onSwitchToSearch();
    }, 1800);
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm">
      <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center font-display">
        <Plus size={16} className="text-blue-600 mr-1.5 animate-pulse" /> Register New Vehicle
      </h2>

      {/* Visual notification indicating multi-vehicle linking mode */}
      {prefillData && (
        <div className="mb-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-3 flex items-start justify-between">
          <div className="flex items-start space-x-2 text-xs">
            <UserPlus size={16} className="text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-blue-900">Multi-Vehicle Mode Active</p>
              <p className="text-blue-700/80 text-[10px] mt-0.5">
                Registering another vehicle under <span className="font-bold">{prefillData.name}</span> in Flat <span className="font-bold">{prefillData.flat}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetOwnerFields}
            className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-200/50 rounded-lg transition-all cursor-pointer"
            title="Clear and register different owner"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Car Plate Number */}
        <div>
          <label htmlFor="addCarNum" className="block text-slate-700 text-xs font-bold mb-1.5">
            Vehicle License Plate Number <span className="text-red-500">*</span>
          </label>
          <input
            id="addCarNum"
            type="text"
            required
            value={carNum}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setCarNum(e.target.value)}
            placeholder="e.g. GJ01AB1234"
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 uppercase font-mono font-bold text-slate-800 transition-all text-sm"
          />
        </div>

        {/* Vehicle Type Selection (2-Wheeler vs 4-Wheeler) */}
        <div>
          <label className="block text-slate-700 text-xs font-bold mb-1.5">
            Select Vehicle Type <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setVehicleType('4-Wheeler')}
              className={`p-3 rounded-xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                vehicleType === '4-Wheeler'
                  ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                  : 'border-slate-100 bg-slate-50 hover:bg-slate-100/60 text-slate-400 hover:text-slate-600'
              }`}
            >
              <Car className="mb-1" size={20} />
              <span className="text-xs font-bold font-display">4-Wheeler</span>
              <span className="text-[10px] opacity-75 font-semibold">Car / SUV</span>
            </button>
            <button
              type="button"
              onClick={() => setVehicleType('2-Wheeler')}
              className={`p-3 rounded-xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                vehicleType === '2-Wheeler'
                  ? 'border-blue-600 bg-blue-50/50 text-blue-700'
                  : 'border-slate-100 bg-slate-50 hover:bg-slate-100/60 text-slate-400 hover:text-slate-600'
              }`}
            >
              <Bike className="mb-1" size={20} />
              <span className="text-xs font-bold font-display">2-Wheeler</span>
              <span className="text-[10px] opacity-75 font-semibold">Bike / Scooter</span>
            </button>
          </div>
        </div>

        {/* Owner's Name */}
        <div>
          <label htmlFor="addName" className="block text-slate-700 text-xs font-bold mb-1.5">
            Owner&apos;s Name <span className="text-red-500">*</span>
          </label>
          <input
            id="addName"
            type="text"
            required
            disabled={!!prefillData}
            value={name}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
            placeholder="Enter owner's full name"
            className={`w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 capitalize font-medium text-slate-800 transition-all text-sm ${
              prefillData ? 'bg-slate-50 border-slate-150 cursor-not-allowed opacity-80' : ''
            }`}
          />
        </div>

        {/* Mobile Number */}
        <div>
          <label htmlFor="addMobile" className="block text-slate-700 text-xs font-bold mb-1.5">
            Mobile Number (10 Digits) <span className="text-red-500">*</span>
          </label>
          <input
            id="addMobile"
            type="tel"
            required
            disabled={!!prefillData}
            pattern="[0-9]{10}"
            maxLength={10}
            value={mobile}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setMobile(e.target.value)}
            placeholder="e.g. 9876543210"
            className={`w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono font-semibold text-slate-800 transition-all text-sm ${
              prefillData ? 'bg-slate-50 border-slate-150 cursor-not-allowed opacity-80' : ''
            }`}
          />
        </div>

        {/* Flat / House No */}
        <div>
          <label htmlFor="addFlat" className="block text-slate-700 text-xs font-bold mb-1.5">
            Flat / House Number <span className="text-red-500">*</span>
          </label>
          <input
            id="addFlat"
            type="text"
            required
            disabled={!!prefillData}
            value={flat}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setFlat(e.target.value)}
            placeholder="e.g. A-101 or B-205"
            className={`w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 uppercase font-semibold text-slate-800 transition-all text-sm ${
              prefillData ? 'bg-slate-50 border-slate-150 cursor-not-allowed opacity-80' : ''
            }`}
          />
        </div>

        {/* Notification Boxes */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-xs font-semibold flex items-start space-x-2"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-3 rounded-lg text-xs font-semibold flex items-start space-x-2"
            >
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold">Data saved successfully!</p>
                <p className="text-[10px] text-emerald-600 font-normal mt-0.5">Returning to search...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Save size={16} />
          <span>Save Vehicle</span>
        </button>
      </form>

      <div className="mt-5 border-t border-slate-100 pt-4 flex items-start space-x-2.5 text-[11px] text-slate-400">
        <ShieldCheck size={16} className="text-emerald-500 shrink-0 mt-0.5" />
        <p>Saved data is stored in your local browser memory (localStorage) and will persist across sessions.</p>
      </div>
    </div>
  );
}
