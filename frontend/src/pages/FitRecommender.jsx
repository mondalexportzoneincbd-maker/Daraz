import { useState, useContext, useMemo, useRef, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';

/* Enhanced icons */
const SparkIcon = (props) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M12 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z"/>
  </svg>
);

const RulerIcon = (props) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M3 5h18v14H3zM6 9h2v2H6zm4 0h2v2h-2zm4 0h2v2h-2zM6 13h2v2H6zm4 0h2v2h-2zm4 0h2v2h-2z"/>
  </svg>
);

const ScaleIcon = (props) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M7 2h10l2 6H5L7 2zm-2 8h14l-1.5 10h-11L5 10zm7 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>
  </svg>
);

const ChevronIcon = (props) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M7.41 8.84L12 13.42l4.59-4.58L18 10.25l-6 6-6-6z"/>
  </svg>
);

const HistoryIcon = (props) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true" {...props}>
    <path fill="currentColor" d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/>
  </svg>
);

/* Enhanced helpers */
const toCm = (v, unit) => (unit === 'in' ? Math.round(Number(v) * 2.54) : Number(v));
const toKg = (v, unit) => (unit === 'lb' ? Math.round(Number(v) * 0.453592) : Number(v));

const UnitToggle = ({ value, onChange, left, right, label }) => (
  <div className="inline-flex p-1 text-xs bg-white border border-gray-300 rounded-full shadow-sm">
    <button
      type="button"
      onClick={() => onChange(left)}
      className={`px-3 py-1.5 rounded-full transition-all duration-200 ${
        value === left 
          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md' 
          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
      }`}
      aria-label={`${label}: ${left}`}
    >
      {left.toUpperCase()}
    </button>
    <button
      type="button"
      onClick={() => onChange(right)}
      className={`px-3 py-1.5 rounded-full transition-all duration-200 ${
        value === right 
          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md' 
          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
      }`}
      aria-label={`${label}: ${right}`}
    >
      {right.toUpperCase()}
    </button>
  </div>
);

const Chip = ({ active, children, onClick, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-xl px-4 py-3 text-sm border transition-all duration-200 flex items-center gap-2 ${
      active 
        ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' 
        : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-300 hover:shadow-md'
    }`}
  >
    {icon}
    {children}
  </button>
);

const FitRecommender = () => {
  const { backendUrl, setRecommendedSize } = useContext(ShopContext);
  const formRef = useRef(null);

  // Enhanced state management
  const [heightUnit, setHeightUnit] = useState('cm');
  const [weightUnit, setWeightUnit] = useState('kg');
  const [form, setForm] = useState({ height: '', weight: '', bodyType: 'average' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [recommendationHistory, setRecommendationHistory] = useState([]);
  const [bmi, setBmi] = useState(null);

  // Enhanced ranges with better validation
  const ranges = useMemo(() => {
    return heightUnit === 'cm'
      ? { hMin: 120, hMax: 220, hStep: 1, hPh: '175' }
      : { hMin: 47,  hMax: 87,  hStep: 1, hPh: '69' };
  }, [heightUnit]);

  const wranges = useMemo(() => {
    return weightUnit === 'kg'
      ? { wMin: 35,  wMax: 180, wStep: 1, wPh: '70' }
      : { wMin: 80,  wMax: 400, wStep: 1, wPh: '154' };
  }, [weightUnit]);

  // Enhanced calculations
  const hNum = Number(form.height) || 0;
  const wNum = Number(form.weight) || 0;
  const cmForApi = toCm(hNum, heightUnit);
  const kgForApi = toKg(wNum, weightUnit);

  // Calculate BMI when values change
  useEffect(() => {
    if (hNum > 0 && wNum > 0) {
      const heightInMeters = cmForApi / 100;
      const calculatedBmi = kgForApi / (heightInMeters * heightInMeters);
      setBmi(calculatedBmi.toFixed(1));
    } else {
      setBmi(null);
    }
  }, [hNum, wNum, cmForApi, kgForApi]);

  const invalidHeight = !(hNum >= ranges.hMin && hNum <= ranges.hMax);
  const invalidWeight = !(wNum >= wranges.wMin && wNum <= wranges.wMax);

  const disabled = loading || !hNum || !wNum || invalidHeight || invalidWeight;

  const setField = (name, val) => setForm((f) => ({ ...f, [name]: val }));

  // Enhanced submit handler with history
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult('');
    
    try {
      const payload = { 
        height: cmForApi, 
        weight: kgForApi, 
        bodyType: form.bodyType,
        timestamp: new Date().toISOString()
      };
      
      const res = await axios.post(`${backendUrl}/api/size/recommend`, payload, { 
        withCredentials: true 
      });
      
      if (res.data.success) {
        const recommendation = {
          size: res.data.size,
          timestamp: payload.timestamp,
          measurements: { ...payload }
        };
        
        setResult(res.data.size);
        setRecommendedSize(res.data.size);
        
        // Add to history
        setRecommendationHistory(prev => [recommendation, ...prev.slice(0, 9)]);
        
        toast.success('Size recommendation generated!', {
          icon: '👕'
        });
      } else {
        toast.error(res.data.message || 'Failed to get recommendation');
      }
    } catch (error) {
      toast.error('Failed to get recommendation');
      console.error('Recommendation error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Enhanced presets with icons
  const presets = [
    { h: 170, w: 60, bt: 'slim', label: 'Lean', emoji: '🏃' },
    { h: 175, w: 72, bt: 'average', label: 'Balanced', emoji: '⚖️' },
    { h: 165, w: 85, bt: 'curvy', label: 'Curvy', emoji: '💃' },
    { h: 180, w: 78, bt: 'athletic', label: 'Athletic', emoji: '🏋️' },
  ];

  const applyPreset = ({ h, w, bt }) => {
    setHeightUnit('cm');
    setWeightUnit('kg');
    setForm({ height: String(h), weight: String(w), bodyType: bt });
    setResult('');
  };

  // Body type options with icons
  const bodyTypes = [
    { id: 'slim', label: 'Slim', icon: '👤', desc: 'Lean frame' },
    { id: 'average', label: 'Average', icon: '🙂', desc: 'Balanced build' },
    { id: 'curvy', label: 'Curvy', icon: '🔺', desc: 'Hourglass shape' },
    { id: 'athletic', label: 'Athletic', icon: '💪', desc: 'Muscular build' },
  ];

  // BMI interpretation
  const getBmiCategory = (bmi) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'text-blue-600' };
    if (bmi < 25) return { category: 'Normal', color: 'text-green-600' };
    if (bmi < 30) return { category: 'Overweight', color: 'text-yellow-600' };
    return { category: 'Obese', color: 'text-red-600' };
  };

  const bmiInfo = bmi ? getBmiCategory(bmi) : null;

  return (
    <section className="px-4">
      <div className="relative max-w-2xl mx-auto my-10">
        {/* Enhanced gradient halo */}
        <div className="pointer-events-none absolute -inset-[1px] -z-10 rounded-[28px] bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 opacity-20 blur-xl animate-pulse-slow" />
        
        {/* Enhanced card */}
        <div className="rounded-[28px] border border-gray-200/80 bg-white/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-indigo-100/50">
          {/* Enhanced top loader */}
          {loading && (
            <div className="h-1.5 mb-6 overflow-hidden bg-gray-100 rounded-full">
              <div className="w-full h-full bg-gradient-to-r from-indigo-500 to-purple-600 animate-pulse" />
            </div>
          )}

          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-2 border border-indigo-100 rounded-full bg-gradient-to-r from-indigo-50 to-purple-50">
              <SparkIcon className="text-indigo-600" />
              <span className="text-sm font-medium text-indigo-700">AI Fit Assistant</span>
            </div>
            <h2 className="text-3xl font-bold text-transparent bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text">
              Fit Recommender
            </h2>
            <p className="max-w-md mx-auto mt-2 text-sm text-gray-500">
              Get personalized size recommendations based on your unique measurements and body type
            </p>
          </div>

          {/* Enhanced Presets */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <span className="text-xs font-medium text-gray-500">Quick presets:</span>
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-all duration-200 flex items-center gap-1.5 shadow-sm hover:shadow-md"
              >
                <span>{p.emoji}</span>
                {p.label}
              </button>
            ))}
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="mt-8 space-y-6">
            {/* Enhanced Height Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="height" className="text-sm font-semibold text-gray-700">
                  Height
                </label>
                <UnitToggle
                  value={heightUnit}
                  onChange={(u) => { setHeightUnit(u); setResult(''); }}
                  left="cm"
                  right="in"
                  label="Height unit"
                />
              </div>
              
              <div className="relative group">
                <span className="absolute text-gray-500 transition-colors -translate-y-1/2 pointer-events-none group-focus-within:text-indigo-600 left-3 top-1/2">
                  <RulerIcon />
                </span>
                <input
                  id="height"
                  type="number"
                  inputMode="numeric"
                  min={ranges.hMin}
                  max={ranges.hMax}
                  step={ranges.hStep}
                  placeholder={ranges.hPh}
                  value={form.height}
                  onChange={(e) => setField('height', e.target.value)}
                  className={`w-full rounded-xl border-2 bg-white pl-10 pr-4 py-4 text-base text-gray-900 outline-none transition-all duration-200 group
                    ${invalidHeight 
                      ? 'border-rose-300 focus:border-rose-500' 
                      : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                    }`}
                  aria-invalid={invalidHeight ? 'true' : 'false'}
                />
              </div>
              
              <div className="space-y-2">
                <input
                  type="range"
                  min={ranges.hMin}
                  max={ranges.hMax}
                  step={ranges.hStep}
                  value={hNum || ranges.hMin}
                  onChange={(e) => setField('height', e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gradient"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{ranges.hMin}{heightUnit}</span>
                  <span>{ranges.hMax}{heightUnit}</span>
                </div>
              </div>
            </div>

            {/* Enhanced Weight Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="weight" className="text-sm font-semibold text-gray-700">
                  Weight
                </label>
                <UnitToggle
                  value={weightUnit}
                  onChange={(u) => { setWeightUnit(u); setResult(''); }}
                  left="kg"
                  right="lb"
                  label="Weight unit"
                />
              </div>
              
              <div className="relative group">
                <span className="absolute text-gray-500 transition-colors -translate-y-1/2 pointer-events-none group-focus-within:text-indigo-600 left-3 top-1/2">
                  <ScaleIcon />
                </span>
                <input
                  id="weight"
                  type="number"
                  inputMode="numeric"
                  min={wranges.wMin}
                  max={wranges.wMax}
                  step={wranges.wStep}
                  placeholder={wranges.wPh}
                  value={form.weight}
                  onChange={(e) => setField('weight', e.target.value)}
                  className={`w-full rounded-xl border-2 bg-white pl-10 pr-4 py-4 text-base text-gray-900 outline-none transition-all duration-200 group
                    ${invalidWeight 
                      ? 'border-rose-300 focus:border-rose-500' 
                      : 'border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                    }`}
                  aria-invalid={invalidWeight ? 'true' : 'false'}
                />
              </div>
              
              <div className="space-y-2">
                <input
                  type="range"
                  min={wranges.wMin}
                  max={wranges.wMax}
                  step={wranges.wStep}
                  value={wNum || wranges.wMin}
                  onChange={(e) => setField('weight', e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gradient"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{wranges.wMin}{weightUnit}</span>
                  <span>{wranges.wMax}{weightUnit}</span>
                </div>
              </div>
            </div>

            {/* BMI Display */}
            {bmi && (
              <div className="p-4 border border-blue-200 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Your BMI</p>
                    <p className={`text-2xl font-bold ${bmiInfo?.color}`}>
                      {bmi}
                    </p>
                    <p className="text-xs text-gray-600">{bmiInfo?.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600">Healthy range</p>
                    <p className="text-sm font-medium text-gray-800">18.5 - 24.9</p>
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced Body Type Selection */}
            <div className="space-y-3">
              <span className="block text-sm font-semibold text-gray-700">Body Type</span>
              <div className="grid grid-cols-2 gap-3">
                {bodyTypes.map((bt) => (
                  <Chip
                    key={bt.id}
                    active={form.bodyType === bt.id}
                    onClick={() => { setField('bodyType', bt.id); setResult(''); }}
                    icon={<span className="text-base">{bt.icon}</span>}
                  >
                    <div className="text-left">
                      <div className="font-medium">{bt.label}</div>
                      <div className="text-xs opacity-70">{bt.desc}</div>
                    </div>
                  </Chip>
                ))}
              </div>
            </div>

            {/* Enhanced Submit Button */}
            <button
              type="submit"
              disabled={disabled}
              className="relative w-full px-6 py-4 overflow-hidden font-semibold text-white transition-all duration-300 shadow-lg group rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <div className="relative z-10 flex items-center justify-center gap-3">
                <SparkIcon className="w-5 h-5" />
                <span>{loading ? 'Analyzing Measurements...' : 'Get Size Recommendation'}</span>
              </div>
              <div className="absolute inset-0 transition-opacity duration-300 opacity-0 bg-gradient-to-r from-indigo-700 to-purple-700 group-hover:opacity-100" />
            </button>
          </form>

          {/* Enhanced Result Display */}
          {result && (
            <div className="p-6 mt-6 border-2 shadow-lg rounded-2xl border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-50">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 mb-3 border rounded-full bg-emerald-100 border-emerald-200">
                  <SparkIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-700">Recommended Size</span>
                </div>
                <p className="mb-4 text-lg text-gray-700">
                  Based on your measurements, your ideal size is:
                </p>
                <div className="inline-flex items-center gap-3 px-6 py-4 bg-white border shadow-sm rounded-xl border-emerald-200">
                  <span className="text-3xl font-bold text-emerald-600">{result}</span>
                  <div className="w-1 h-8 rounded-full bg-emerald-200" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-700">Perfect Fit</p>
                    <p className="text-xs text-gray-500">Based on {cmForApi}cm, {kgForApi}kg</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* History Section */}
          {recommendationHistory.length > 0 && (
            <div className="pt-6 mt-6 border-t border-gray-200">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 text-sm font-medium text-gray-700 transition-colors hover:text-indigo-600"
              >
                <HistoryIcon />
                <span>Recent Recommendations ({recommendationHistory.length})</span>
                <ChevronIcon className={`transform transition-transform ${showHistory ? 'rotate-180' : ''}`} />
              </button>
              
              {showHistory && (
                <div className="mt-3 space-y-2 overflow-y-auto max-h-60">
                  {recommendationHistory.map((rec, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                      <div>
                        <span className="font-medium text-gray-900">{rec.size}</span>
                        <p className="text-xs text-gray-500">
                          {new Date(rec.timestamp).toLocaleDateString()} • 
                          {rec.measurements.height}cm, {rec.measurements.weight}kg
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setForm({
                            height: String(rec.measurements.height),
                            weight: String(rec.measurements.weight),
                            bodyType: rec.measurements.bodyType
                          });
                          setHeightUnit('cm');
                          setWeightUnit('kg');
                          setShowHistory(false);
                        }}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        Apply
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Enhanced footer note */}
          <div className="p-4 mt-6 border border-gray-200 rounded-xl bg-gradient-to-r from-gray-50 to-blue-50">
            <p className="text-xs text-center text-gray-600">
              💡 <strong>Pro tip:</strong> Sizes can vary by brand and fit preferences. 
              Use this as your starting point and adjust based on your comfort.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .accent-gradient {
          background: linear-gradient(to right, #e5e7eb, #e5e7eb);
        }
        
        .accent-gradient::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(99, 102, 241, 0.4);
        }
        
        .accent-gradient::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 6px rgba(99, 102, 241, 0.4);
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.3; }
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
};

export default FitRecommender;