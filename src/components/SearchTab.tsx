import { useState, useMemo, ChangeEvent, KeyboardEvent } from 'react';
import { Search, Phone, User, Home, AlertTriangle, ArrowRight, ShieldCheck, Trash2, X, Car, Bike, Plus, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vehicle } from '../types';

interface SearchTabProps {
  vehicles: Vehicle[];
  onDeleteVehicle: (carNum: string) => void;
  isAdmin: boolean;
  onAddAnotherVehicle: (data: { name: string; mobile: string; flat: string }) => void;
}

export default function SearchTab({ vehicles, onDeleteVehicle, isAdmin, onAddAnotherVehicle }: SearchTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedVehicle, setSearchedVehicle] = useState<Vehicle | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState<string | null>(null);

  // Normalize query: uppercase, remove spaces
  const normalizedQuery = useMemo(() => {
    return searchQuery.replace(/\s+/g, '').toUpperCase();
  }, [searchQuery]);

  // Dynamic filter for suggestions as user types (non-empty query)
  const suggestions = useMemo(() => {
    if (!normalizedQuery) return [];
    return vehicles.filter(v => 
      v.carNum.includes(normalizedQuery) || 
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.flat.toUpperCase().includes(normalizedQuery)
    ).slice(0, 5);
  }, [vehicles, normalizedQuery, searchQuery]);

  // Find other vehicles owned by the same resident or flat
  const coResidentVehicles = useMemo(() => {
    if (!searchedVehicle) return [];
    return vehicles.filter(v => v.flat === searchedVehicle.flat && v.carNum !== searchedVehicle.carNum);
  }, [vehicles, searchedVehicle]);

  const handleSearch = () => {
    if (!normalizedQuery) {
      alert("Please enter a vehicle number");
      return;
    }

    const found = vehicles.find(v => v.carNum === normalizedQuery);
    if (found) {
      setSearchedVehicle(found);
    } else {
      setSearchedVehicle(null);
    }
    setHasSearched(true);
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const selectVehicleFromList = (vehicle: Vehicle) => {
    setSearchedVehicle(vehicle);
    setSearchQuery(vehicle.carNum);
    setHasSearched(true);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchedVehicle(null);
    setHasSearched(false);
  };

  const handleDelete = (carNum: string) => {
    onDeleteVehicle(carNum);
    if (searchedVehicle?.carNum === carNum) {
      setSearchedVehicle(null);
      setHasSearched(false);
    }
    setShowConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Search Bar Block */}
      <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
        <label htmlFor="searchInput" className="block text-slate-700 text-sm font-semibold mb-2 font-display animate-slide-up">
          Enter Vehicle Number
        </label>
        <div className="relative flex items-center">
          <div className="absolute left-3.5 text-slate-400">
            <Search size={18} />
          </div>
          <input
            id="searchInput"
            type="text"
            value={searchQuery}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Example: GJ01AB1234"
            className="w-full pl-11 pr-24 py-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 uppercase font-semibold text-slate-800 transition-all text-sm tracking-wide"
          />
          <div className="absolute right-1.5 top-1.5 flex items-center space-x-1">
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-md transition-colors"
                title="Clear"
              >
                <X size={16} />
              </button>
            )}
            <button
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-md transition-colors flex items-center justify-center shadow-sm"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2 font-sans">
          Enter plate number without spaces (e.g. <span className="font-mono font-bold text-slate-600">MH02XY9876</span>)
        </p>
      </div>

      {/* Real-time Autofill Suggestions */}
      <AnimatePresence>
        {suggestions.length > 0 && !hasSearched && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-white border border-slate-200 rounded-xl shadow-md divide-y divide-slate-100 overflow-hidden z-20 relative"
          >
            <div className="px-4 py-2 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Matching Vehicles
            </div>
            {suggestions.map((vehicle) => (
              <button
                key={vehicle.carNum}
                onClick={() => selectVehicleFromList(vehicle)}
                className="w-full px-4 py-2.5 text-left hover:bg-blue-50/50 flex items-center justify-between transition-colors group cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  {vehicle.vehicleType === '2-Wheeler' ? (
                    <Bike size={14} className="text-slate-400 group-hover:text-amber-500 transition-colors" />
                  ) : (
                    <Car size={14} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                  )}
                  <span className="font-mono font-bold text-blue-700 group-hover:text-blue-800 tracking-wider text-sm uppercase">
                    {vehicle.carNum}
                  </span>
                  <span className="text-xs text-slate-400 ml-1">
                    ({vehicle.flat})
                  </span>
                </div>
                <div className="text-xs text-slate-500 font-medium group-hover:text-slate-800">
                  {vehicle.name} &rarr;
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result Cards with Framer Motion for Smooth Appearance */}
      <AnimatePresence mode="wait">
        {hasSearched && searchedVehicle && (
          <motion.div
            key={searchedVehicle.carNum}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="bg-white border-2 border-slate-100 rounded-2xl p-5 shadow-md relative overflow-hidden"
          >
            {/* Type Accent Strip */}
            <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${
              searchedVehicle.vehicleType === '2-Wheeler'
                ? 'from-amber-500 to-amber-600'
                : 'from-blue-600 to-indigo-600'
            }`} />

            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mt-1">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-display">Vehicle Number</p>
                <div className="flex items-center space-x-2 mt-0.5">
                  <h3 className="font-mono font-extrabold text-2xl text-slate-900 tracking-wider uppercase">
                    {searchedVehicle.carNum}
                  </h3>
                  <span className={`inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    searchedVehicle.vehicleType === '2-Wheeler'
                      ? 'bg-amber-50 text-amber-700 border-amber-200/50'
                      : 'bg-blue-50 text-blue-700 border-blue-200/50'
                  }`}>
                    {searchedVehicle.vehicleType === '2-Wheeler' ? <Bike size={11} /> : <Car size={11} />}
                    <span>{searchedVehicle.vehicleType}</span>
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1 border border-emerald-200/50">
                <ShieldCheck size={14} />
                <span>Registered</span>
              </div>
            </div>

            {/* Content Details */}
            <div className="mt-4 space-y-4">
              {/* Malik Name */}
              <div className="flex items-start">
                <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mr-3 shrink-0 border border-blue-100">
                  <User size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Owner&apos;s Name</p>
                  <p className="font-bold text-slate-800 text-base capitalize mt-0.5">{searchedVehicle.name}</p>
                </div>
              </div>

              {/* House Number */}
              <div className="flex items-start">
                <div className="w-9 h-9 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mr-3 shrink-0 border border-purple-100">
                  <Home size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Flat / House No.</p>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="font-bold text-slate-800 text-lg uppercase">{searchedVehicle.flat}</p>
                    {/* Add Another Vehicle Shortcut button - Admin Only */}
                    {isAdmin && (
                      <button
                        onClick={() => onAddAnotherVehicle({
                          name: searchedVehicle.name,
                          mobile: searchedVehicle.mobile,
                          flat: searchedVehicle.flat
                        })}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 active:bg-blue-200 text-blue-700 rounded-lg text-[11px] font-bold transition-all border border-blue-100 cursor-pointer"
                        title="Add secondary car or motorcycle for this flat"
                      >
                        <Plus size={12} />
                        <span>Add Another Vehicle</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Mobile and Action Buttons */}
              <div className="flex items-start justify-between">
                <div className="flex items-start">
                  <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mr-3 shrink-0 border border-emerald-100">
                    <Phone size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Mobile Number</p>
                    <p className="font-mono font-bold text-slate-800 text-base mt-0.5">{searchedVehicle.mobile}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end space-y-2">
                  <a
                    href={`tel:${searchedVehicle.mobile}`}
                    className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm hover:shadow active:scale-95"
                  >
                    <Phone size={14} />
                    <span>Call Owner</span>
                  </a>
                  
                  {/* Delete Option for Administration - Only shown if user is Admin */}
                  {isAdmin && (
                    showConfirmDelete !== searchedVehicle.carNum ? (
                      <button
                        onClick={() => setShowConfirmDelete(searchedVehicle.carNum)}
                        className="text-[10px] text-slate-400 hover:text-red-500 font-semibold flex items-center space-x-1 transition-colors pt-2"
                      >
                        <Trash2 size={12} />
                        <span>Delete Vehicle Record</span>
                      </button>
                    ) : (
                      <div className="bg-red-50 rounded-lg p-2 border border-red-200 text-right">
                        <p className="text-[10px] font-bold text-red-700">Confirm deletion?</p>
                        <div className="flex justify-end space-x-2 mt-1">
                          <button
                            onClick={() => setShowConfirmDelete(null)}
                            className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[9px] font-bold transition-colors cursor-pointer"
                          >
                            No
                          </button>
                          <button
                            onClick={() => handleDelete(searchedVehicle.carNum)}
                            className="px-1.5 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[9px] font-bold transition-colors cursor-pointer"
                          >
                            Yes, Delete
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* OTHER VEHICLES OWNED BY SAME RESIDENT list */}
              {coResidentVehicles.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2 font-display">
                    Other Registered Vehicles at {searchedVehicle.flat}
                  </p>
                  <div className="space-y-1.5">
                    {coResidentVehicles.map((ov) => (
                      <div
                        key={ov.carNum}
                        className="flex items-center justify-between bg-slate-50 border border-slate-100/70 p-2 rounded-lg text-xs hover:bg-slate-100/50 transition-colors"
                      >
                        <div className="flex items-center space-x-2">
                          {ov.vehicleType === '2-Wheeler' ? (
                            <Bike size={13} className="text-amber-500" />
                          ) : (
                            <Car size={13} className="text-blue-600" />
                          )}
                          <span className="font-mono font-bold text-slate-700 uppercase tracking-wide">
                            {ov.carNum}
                          </span>
                          <span className="text-[9px] bg-slate-200/60 text-slate-500 px-1.5 py-0.5 rounded font-medium">
                            {ov.vehicleType}
                          </span>
                        </div>
                        <button
                          onClick={() => selectVehicleFromList(ov)}
                          className="text-[10px] text-blue-600 hover:text-blue-800 font-bold flex items-center space-x-0.5 cursor-pointer"
                        >
                          <Eye size={10} className="mr-0.5" />
                          <span>View Detail</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Not Found Screen */}
        {hasSearched && !searchedVehicle && (
          <motion.div
            key="notfound"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-red-50/70 border border-red-200/60 p-6 rounded-2xl text-center space-y-3"
          >
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Vehicle record not found!</h4>
              <p className="text-xs text-slate-500 mt-1">
                Please check the vehicle number (<span className="font-mono font-bold text-slate-600 uppercase">{normalizedQuery}</span>) or tap &ldquo;Add Vehicle&rdquo; to register the data.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Directory list of all active vehicles - Elegant visual index */}
      <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider font-display">
            Registered Vehicles ({vehicles.length})
          </p>
          <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-bold uppercase">
            Society DB
          </span>
        </div>

        {vehicles.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4 italic">
            No vehicles registered yet.
          </p>
        ) : (
          <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {vehicles.map((v) => (
              <div
                key={v.carNum}
                onClick={() => selectVehicleFromList(v)}
                className="bg-white border border-slate-100 hover:border-blue-200/80 hover:bg-blue-50/10 p-2.5 rounded-lg flex items-center justify-between transition-all cursor-pointer shadow-sm group"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="px-2 py-1 bg-slate-100 rounded text-slate-600 font-mono text-[11px] font-bold group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors uppercase flex items-center space-x-1">
                    {v.vehicleType === '2-Wheeler' ? <Bike size={11} className="text-amber-500" /> : <Car size={11} className="text-blue-600" />}
                    <span>{v.carNum}</span>
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-700 text-xs capitalize">{v.name}</h5>
                    <p className="text-[9px] text-slate-400">Flat: <span className="font-semibold text-slate-600">{v.flat}</span> <span className="ml-1 opacity-70">({v.vehicleType})</span></p>
                  </div>
                </div>
                <div className="text-[9px] font-medium text-slate-400 flex items-center space-x-1 bg-slate-100 px-2 py-0.5 rounded-full group-hover:bg-blue-50 group-hover:text-blue-600">
                  <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span>View</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
