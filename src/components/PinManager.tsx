import { useState, useMemo } from 'react';
import { Search, KeyRound, RefreshCw, Eye, EyeOff, Check, Edit2, ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PASSCODES_KEY = 'society_parking_member_passcodes_v1';

export default function PinManager() {
  // Generate All 140 valid flats
  const allFlats = useMemo(() => {
    const flats: string[] = [];
    const blocks: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
    for (const b of blocks) {
      const limit = b === 'A' ? 6 : 7;
      for (let floor = 1; floor <= 7; floor++) {
        for (let suffix = 1; suffix <= limit; suffix++) {
          flats.push(`${b}-${floor}0${suffix}`);
        }
      }
    }
    return flats;
  }, []);

  // Sync state for actual stored passcodes
  const [passcodesMap, setPasscodesMap] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem(PASSCODES_KEY);
    return saved ? JSON.parse(saved) : {};
  });

  // Filters State
  const [selectedBlock, setSelectedBlock] = useState<'ALL' | 'A' | 'B' | 'C'>('ALL');
  const [selectedFloor, setSelectedFloor] = useState<'ALL' | number>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Password Reveal Map
  const [revealedFlats, setRevealedFlats] = useState<Record<string, boolean>>({});

  // Active editing unit
  const [editingFlat, setEditingFlat] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');

  // Notification Banner
  const [notify, setNotify] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Filter logic
  const filteredFlats = useMemo(() => {
    return allFlats.filter((flat) => {
      // Block match
      const blockPart = flat.split('-')[0];
      if (selectedBlock !== 'ALL' && blockPart !== selectedBlock) {
        return false;
      }

      // Floor match
      const floorPart = parseInt(flat.split('-')[1][0]);
      if (selectedFloor !== 'ALL' && floorPart !== selectedFloor) {
        return false;
      }

      // Query match
      if (searchQuery.trim() !== '') {
        const normalizedQuery = searchQuery.toLowerCase().replace(/\s+/g, '');
        const normalizedFlat = flat.toLowerCase();
        if (!normalizedFlat.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [allFlats, selectedBlock, selectedFloor, searchQuery]);

  // Helper trigger notification
  const triggerNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setNotify({ message, type });
    setTimeout(() => {
      setNotify(null);
    }, 3000);
  };

  // Reset PIN to Default
  const handleResetToDefault = (flat: string) => {
    const updated = { ...passcodesMap };
    delete updated[flat]; // removing triggers default 'member123'
    setPasscodesMap(updated);
    localStorage.setItem(PASSCODES_KEY, JSON.stringify(updated));
    triggerNotification(`Passcode reset to default (member123) for Unit ${flat}!`);
  };

  // Toggle Reveal passcode
  const toggleReveal = (flat: string) => {
    setRevealedFlats((prev) => ({
      ...prev,
      [flat]: !prev[flat]
    }));
  };

  // Start Manual PIN Change
  const startEditing = (flat: string, currentVal: string) => {
    setEditingFlat(flat);
    setEditingValue(currentVal);
  };

  // Save manual passcode assignment
  const saveCustomPin = (flat: string) => {
    const cleaned = editingValue.trim();
    if (!cleaned) {
      triggerNotification('PIN cannot be empty!', 'info');
      return;
    }
    if (cleaned.length < 4) {
      triggerNotification('Security alert: Keep PIN at least 4 chars long.', 'info');
      return;
    }

    const updated = { ...passcodesMap, [flat]: cleaned };
    setPasscodesMap(updated);
    localStorage.setItem(PASSCODES_KEY, JSON.stringify(updated));
    setEditingFlat(null);
    triggerNotification(`Custom passcode successfully assigned for Unit ${flat}!`);
  };

  return (
    <div className="space-y-4">
      {/* Dynamic Notifications Banner */}
      <AnimatePresence>
        {notify && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              notify.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-250'
                : 'bg-amber-50 text-amber-800 border-amber-250'
            }`}
          >
            <div className="flex items-center space-x-1.5">
              <ShieldCheck size={14} className={notify.type === 'success' ? 'text-emerald-600' : 'text-amber-600'} />
              <span>{notify.message}</span>
            </div>
            <button onClick={() => setNotify(null)} className="text-slate-400 hover:text-slate-650">
              <X size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Control panel header */}
      <div>
        <h3 className="text-sm font-extrabold text-slate-800 flex items-center space-x-1.5 font-display">
          <KeyRound size={16} className="text-indigo-600" />
          <span>Resident PIN Registry ({allFlats.length} Units)</span>
        </h3>
        <p className="text-[11px] text-slate-400 font-medium">
          Authoritative console to look up active resident PINs & rescue lost/forgotten passcodes.
        </p>
      </div>

      {/* Interactive Filter Toolbar */}
      <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 space-y-2">
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-slate-400">
            <Search size={14} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Specific Flat (e.g. B-101, A-703, C-4)..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-200/80 bg-white focus:outline-none focus:border-indigo-500 font-display text-xs text-slate-755 placeholder:text-slate-400"
          />
        </div>

        {/* Dropdown Filters Row */}
        <div className="grid grid-cols-2 gap-2">
          {/* Block Selection */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Filter Flat Block</label>
            <select
              value={selectedBlock}
              onChange={(e) => setSelectedBlock(e.target.value as any)}
              className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="ALL">All Blocks (A, B, C)</option>
              <option value="A">Block A</option>
              <option value="B">Block B</option>
              <option value="C">Block C</option>
            </select>
          </div>

          {/* Floor Selection */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Filter Floor</label>
            <select
              value={selectedFloor === 'ALL' ? 'ALL' : selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value === 'ALL' ? 'ALL' : parseInt(e.target.value))}
              className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="ALL">All Floors (1 to 7)</option>
              {[1, 2, 3, 4, 5, 6, 7].map((fl) => (
                <option key={fl} value={fl}>
                  {fl} Floor
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Workspace */}
      <div className="max-h-[380px] overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100 scrollbar-thin bg-white">
        {filteredFlats.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <KeyRound size={28} className="mx-auto text-slate-300 stroke-[1.5] mb-2 animate-bounce" />
            <p className="text-xs font-bold font-display">No registered flat units match your search filters.</p>
            <p className="text-[10px] text-slate-400 mt-1">Try resetting the Block or Floor dropdown query filters.</p>
          </div>
        ) : (
          filteredFlats.map((flat) => {
            const hasCustomPin = Object.prototype.hasOwnProperty.call(passcodesMap, flat);
            const activePin = passcodesMap[flat] || 'member123';
            const isRevealed = !!revealedFlats[flat];
            const isEditing = editingFlat === flat;

            return (
              <div key={flat} className="p-3 select-none flex flex-col space-y-2 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {/* Flat Badge */}
                    <span className="font-mono text-[11.5px] font-black text-indigo-700 bg-indigo-50 border border-indigo-100/50 px-2.5 py-1 rounded-lg">
                      {flat}
                    </span>
                    {/* Status Dot */}
                    {hasCustomPin ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-100 uppercase tracking-wide">
                        Custom PIN
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-500 border border-slate-200/50 uppercase tracking-wide">
                        Default
                      </span>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center space-x-1">
                    {/* Reveal/Hide Eye Toggle */}
                    <button
                      onClick={() => toggleReveal(flat)}
                      className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-all cursor-pointer border border-transparent hover:border-slate-200/60"
                      title={isRevealed ? 'Mask PIN Code' : 'Reveal Current PIN Code'}
                    >
                      {isRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>

                    {/* Edit/Change passcode button */}
                    <button
                      onClick={() => (isEditing ? setEditingFlat(null) : startEditing(flat, activePin))}
                      className={`p-1 rounded transition-all cursor-pointer border ${
                        isEditing
                          ? 'text-indigo-650 bg-indigo-50 border-indigo-205'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 border-transparent hover:border-slate-200/60'
                      }`}
                      title={isEditing ? 'Cancel Edit' : 'Manually Change Passcode'}
                    >
                      {isEditing ? <X size={13} /> : <Edit2 size={13} />}
                    </button>

                    {/* Reset with defaults option */}
                    {hasCustomPin && (
                      <button
                        onClick={() => handleResetToDefault(flat)}
                        className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-all cursor-pointer border border-transparent hover:border-rose-100"
                        title="Force Reset Passcode to Default ('member123')"
                      >
                        <RefreshCw size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Secret passcode display / editing sub-row */}
                <div className="pl-1 bg-slate-50/50 border border-slate-100 rounded-lg p-2 flex items-center justify-between text-xs font-mono">
                  {isEditing ? (
                    <div className="flex items-center space-x-2 w-full">
                      <input
                        type="text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        className="bg-white border border-slate-250 py-1 px-2 rounded-md font-mono text-[11px] text-slate-800 focus:outline-none focus:border-indigo-500 flex-1"
                        placeholder="Assign new PIN"
                      />
                      <button
                        onClick={() => saveCustomPin(flat)}
                        className="bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold p-1 rounded-md transition-all shadow cursor-pointer text-[10px] flex items-center space-x-1 px-1.5 py-1"
                      >
                        <Check size={12} />
                        <span>Save</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1">
                      <span className="text-slate-400 text-[11px]">Pin:</span>
                      <span className={`font-bold transition-all ${isRevealed ? 'text-slate-700 tracking-wider' : 'text-slate-350 select-none tracking-normal font-sans'}`}>
                        {isRevealed ? activePin : '••••••••'}
                      </span>
                    </div>
                  )}

                  {!isEditing && !hasCustomPin && (
                    <span className="text-[10px] text-slate-400 select-none">
                      (member123)
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
