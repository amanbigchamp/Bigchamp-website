import React, { useState, useRef, useEffect } from 'react';
import {
  Shield,
  Dumbbell,
  GraduationCap,
  Camera,
  Upload,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Loader2,
  User as UserIcon,
  LogOut,
  Check,
} from 'lucide-react';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const SUB_TRACKS = {
  ARMY: ['NDA', 'Agniveer / GD', 'CDS / Officer', 'Technical / Nursing', 'Paramilitary'],
  ATHLETE: ['Cricket', 'Athletics / Running', 'Football', 'Wrestling / Boxing', 'Kabaddi / Hockey', 'Other Sport'],
  STUDENT: ['Board Exams (10th / 12th)', 'JEE / NEET', 'UPSC / SSC / State PCS', 'College / Scholarship'],
};

const CRICKET_ROLES = ['Batsman', 'Bowler', 'All-Rounder', 'Wicketkeeper'];

export function computeClientAgeCategory(dobStr) {
  if (!dobStr) return { age: null, category: null };
  const d = new Date(dobStr);
  if (Number.isNaN(d.getTime())) return { age: null, category: null };
  const today = new Date();
  let age = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age -= 1;
  if (age < 0 || age > 100) return { age: null, category: null };
  let category = 'Senior (23+)';
  if (age < 12) category = 'U12';
  else if (age < 14) category = 'U14';
  else if (age < 17) category = 'U17';
  else if (age < 19) category = 'U19';
  else if (age < 23) category = 'U23';
  return { age, category };
}

export default function AspirantProfileWizard({
  initialProfile,
  onSave,
  isFirstTime = false,
  onCancel,
  onLogout,
  standalone = false,
}) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    full_name: initialProfile?.full_name || '',
    mobile: initialProfile?.mobile || '',
    dob: initialProfile?.dob || '',
    live_photo: initialProfile?.live_photo || '',
    state: initialProfile?.state || '',
    district: initialProfile?.district || '',
    pincode: initialProfile?.pincode || '',
    track: initialProfile?.track || '',
    gender: initialProfile?.gender || '',
    sub_track: initialProfile?.sub_track || '',
    sport_role: initialProfile?.sport_role || '',
    qualification: initialProfile?.qualification || '',
    institution: initialProfile?.institution || '',
    current_class: initialProfile?.current_class || '',
    passing_year: initialProfile?.passing_year || '',
    achievements: initialProfile?.achievements || '',
    current_activity: initialProfile?.current_activity || '',
    future_goal: initialProfile?.future_goal || '',
  });

  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 480, height: 480 },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 60);
    } catch {
      setError('Camera unavailable — please upload a photo instead.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0, 400, 400);
    setForm((prev) => ({ ...prev, live_photo: canvas.toDataURL('image/jpeg', 0.85) }));
    stopCamera();
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, live_photo: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const { age, category: ageCategory } = computeClientAgeCategory(form.dob);

  const validateStep = (s) => {
    setError('');
    if (s === 1) {
      if (!form.track) return setError('Please choose your field (Army, Athlete, or Student).'), false;
      if (!form.gender) return setError('Please select Boys or Girls.'), false;
      if (!form.sub_track) return setError('Please select your target / specialization.'), false;
    } else if (s === 2) {
      if (!form.full_name.trim()) return setError('Full Name is required.'), false;
      if (!form.mobile.trim()) return setError('Mobile Number is required.'), false;
      if (!form.dob || !ageCategory) return setError('Please enter a valid Date of Birth.'), false;
    } else if (s === 3) {
      if (!form.state.trim() || !form.district.trim() || !form.pincode.trim()) {
        return setError('State, District, and Pincode are required.'), false;
      }
      if (!form.qualification.trim() || !form.institution.trim() || !form.current_class.trim() || !form.passing_year.trim()) {
        return setError('Please complete Qualification, School/College, Class, and Year.'), false;
      }
    } else if (s === 4) {
      if (!form.future_goal.trim()) return setError('Please tell us your next goal.'), false;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(step)) setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(4)) return;
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const subOptions = SUB_TRACKS[form.track] || [];
  const stepMeta = [
    { num: 1, title: 'What are you preparing for?', sub: 'Select your field, category, and target so we can personalize your portal.' },
    { num: 2, title: 'Your identity & live photo', sub: 'Your Date of Birth automatically assigns your official age category (U12–U23).' },
    { num: 3, title: 'Location & education', sub: 'Helps us match you with state/district hubs, scholarships, and trials.' },
    { num: 4, title: 'Achievements & next goal', sub: 'Tell us what you have done so far and what you want to achieve next.' },
  ];

  const fieldClass =
    'w-full px-4 py-3.5 rounded-xl bg-white/85 border border-slate-200/90 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:bg-white focus:border-[#0A1F44] focus:ring-2 focus:ring-[#0A1F44]/10 focus:outline-none transition';

  const flowBody = (
    <div className="max-w-4xl w-full mx-auto space-y-8">
      {/* Heading */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                disabled={n > step}
                onClick={() => n < step && setStep(n)}
                aria-label={`Step ${n}`}
                className={`h-1.5 rounded-full transition-all ${
                  step === n
                    ? 'w-10 bg-[#0A1F44]'
                    : step > n
                    ? 'w-6 bg-[#138808] cursor-pointer'
                    : 'w-6 bg-slate-300/70 cursor-default'
                }`}
              />
            ))}
          </div>
          {!isFirstTime && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          )}
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-[#0A1F44] tracking-tight leading-tight">
          {stepMeta[step - 1].title}
        </h1>
        <div className="h-1 w-24 rounded-full tiranga-strip" />
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
          {stepMeta[step - 1].sub}
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      <form key={step} onSubmit={handleSubmit} className="space-y-8 animate-step">
        {step === 1 && (
          <div className="space-y-7">
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { id: 'ARMY', title: 'Army & Defense', desc: 'NDA, Agniveer, CDS', icon: Shield, iconBox: 'bg-orange-50 text-orange-600 border-orange-200/70', topBar: 'border-t-4 border-t-[#FF9933]' },
                { id: 'ATHLETE', title: 'Sports & Athlete', desc: 'Cricket, Athletics', icon: Dumbbell, iconBox: 'bg-blue-50 text-[#0A1F44] border-blue-200/70', topBar: 'border-t-4 border-t-[#0A1F44]' },
                { id: 'STUDENT', title: 'Student / Study', desc: 'Boards, JEE, UPSC', icon: GraduationCap, iconBox: 'bg-emerald-50 text-[#138808] border-emerald-200/70', topBar: 'border-t-4 border-t-[#138808]' },
              ].map((t) => {
                const active = form.track === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, track: t.id, sub_track: '', sport_role: '' }))}
                    className={`relative text-left p-6 rounded-2xl border border-slate-200/80 ${t.topBar} transition-all duration-200 ${
                      active
                        ? 'bg-white ring-2 ring-[#0A1F44] shadow-lg -translate-y-0.5'
                        : 'bg-white/80 backdrop-blur-sm hover:bg-white hover:shadow-md hover:-translate-y-0.5 shadow-sm'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-4 right-4 w-5 h-5 rounded-full bg-[#0A1F44] text-white flex items-center justify-center shadow-sm">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${t.iconBox}`}>
                      <t.icon className="w-5 h-5" />
                    </div>
                    <p className="text-base font-bold text-slate-900">{t.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{t.desc}</p>
                  </button>
                );
              })}
            </div>

            {form.track && (
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Category
                </label>
                <div className="inline-flex p-1 rounded-full bg-slate-100 gap-1">
                  {[
                    { id: 'BOYS', label: 'Boys' },
                    { id: 'GIRLS', label: 'Girls' },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, gender: g.id }))}
                      className={`px-7 py-2 rounded-full text-xs font-bold transition ${
                        form.gender === g.id
                          ? 'bg-[#0A1F44] text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {form.track && form.gender && (
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Target / Specialization
                </label>
                <div className="flex flex-wrap gap-2">
                  {subOptions.map((sub) => {
                    const active = form.sub_track === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, sub_track: sub, sport_role: '' }))}
                        className={`px-4 py-2 rounded-full text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#138808] text-white shadow-sm'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {form.track === 'ATHLETE' && form.sub_track === 'Cricket' && (
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Cricket Role
                </label>
                <div className="flex flex-wrap gap-2">
                  {CRICKET_ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, sport_role: role }))}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                        form.sport_role === role
                          ? 'bg-[#0A1F44] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            {/* Live Photo Circle */}
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center shrink-0 ring-2 ring-slate-200">
                {form.live_photo ? (
                  <img src={form.live_photo} alt="Live" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">Live Aspirant Photo</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A1F44] text-white text-xs font-semibold"
                  >
                    <Camera className="w-3.5 h-3.5" /> Take Photo
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            {cameraOpen && (
              <div className="p-4 rounded-2xl bg-slate-100 space-y-3 text-center">
                <video ref={videoRef} autoPlay playsInline className="w-44 h-44 rounded-full object-cover bg-black mx-auto" />
                <div className="flex justify-center gap-2">
                  <button type="button" onClick={capturePhoto} className="px-5 py-2 rounded-full bg-[#138808] text-white text-xs font-bold">
                    Capture
                  </button>
                  <button type="button" onClick={stopCamera} className="px-5 py-2 rounded-full bg-white text-slate-700 text-xs font-semibold">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Date of Birth (DOB) *
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                      className={`${fieldClass} pl-10`}
                    />
                  </div>
                  {ageCategory && (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-50 text-xs font-bold text-[#138808]">
                      Auto Age Category: {ageCategory} ({age} yrs)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">State *</label>
                <select
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className={fieldClass}
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">District *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jaipur"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Pincode *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="302001"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
                  className={`${fieldClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Qualification *</label>
                <select
                  required
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  className={fieldClass}
                >
                  <option value="">Select Qualification</option>
                  <option value="Below 10th">Below 10th</option>
                  <option value="10th Pass">10th Pass</option>
                  <option value="12th Appearing / Pass">12th Appearing / Pass</option>
                  <option value="Pursuing Graduation">Pursuing Graduation</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Post-Graduate">Post-Graduate</option>
                  <option value="Diploma / ITI">Diploma / ITI</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">School / College *</label>
                <input
                  type="text"
                  required
                  placeholder="School or College Name"
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Class / Course *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 12th / B.A. 2nd Year"
                  value={form.current_class}
                  onChange={(e) => setForm({ ...form, current_class: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Year *</label>
                <input
                  type="text"
                  required
                  placeholder="2026"
                  value={form.passing_year}
                  onChange={(e) => setForm({ ...form, passing_year: e.target.value })}
                  className={fieldClass}
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                What are you currently doing?
              </label>
              <input
                type="text"
                placeholder="e.g. Preparing for NDA 2027 / District U19 Cricket"
                value={form.current_activity}
                onChange={(e) => setForm({ ...form, current_activity: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Achievements so far (Medals, Tournaments, Ranks, NCC)
              </label>
              <textarea
                rows={3}
                placeholder="e.g. District Athletics Gold Medal 2025, NCC 'B' Certificate"
                value={form.achievements}
                onChange={(e) => setForm({ ...form, achievements: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                What do you want to achieve next? *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Join Indian Army via NDA / State Cricket Selection"
                value={form.future_goal}
                onChange={(e) => setForm({ ...form, future_goal: e.target.value })}
                className={fieldClass}
              />
            </div>

            {/* Clean Inline Pill Summary */}
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-[#0A1F44]">
                {form.track} • {form.gender}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                {form.sub_track}{form.sport_role ? ` (${form.sport_role})` : ''}
              </span>
              {ageCategory && (
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-xs font-bold text-[#138808]">
                  {ageCategory}
                </span>
              )}
              {form.district && (
                <span className="px-3 py-1 rounded-full bg-orange-50 text-xs font-semibold text-orange-700">
                  {form.district}, {form.state}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-4 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0A1F44] hover:bg-[#071630] text-white text-xs font-semibold shadow-sm transition"
            >
              Continue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#138808] hover:bg-[#0f6e06] text-white text-xs font-bold shadow-sm transition disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Complete &amp; Enter Portal
            </button>
          )}
        </div>
      </form>
    </div>
  );

  if (!standalone) return flowBody;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-100/80 via-white to-emerald-100/80 relative overflow-hidden">
      {/* Subtle Architectural Dot Grid */}
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(#0A1F44 1.1px, transparent 1.1px)', backgroundSize: '24px 24px' }}
      />
      {/* Visible Tiranga Aurora Glows */}
      <div className="absolute -top-28 -left-28 w-[480px] h-[480px] rounded-full bg-[#FF9933]/35 blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-28 -right-28 w-[480px] h-[480px] rounded-full bg-[#138808]/30 blur-[100px] pointer-events-none" />

      {/* Clearly Visible Ashoka-Chakra Watermark (Top-Right) */}
      <svg
        viewBox="0 0 200 200"
        className="absolute right-[-40px] top-16 w-[430px] h-[430px] text-[#0A1F44]/[0.11] pointer-events-none"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="100" cy="100" r="88" strokeWidth="4.5" />
        <circle cx="100" cy="100" r="16" strokeWidth="3.5" />
        {Array.from({ length: 24 }).map((_, i) => {
          const angle = (i * 15 * Math.PI) / 180;
          const x2 = 100 + 86 * Math.cos(angle);
          const y2 = 100 + 86 * Math.sin(angle);
          return <line key={i} x1="100" y1="100" x2={x2} y2={y2} strokeWidth="2" />;
        })}
      </svg>

      {/* Apki Bari Logo Watermark (Bottom-Center) */}
      <img
        src="/images/apki-bari-logo.jpg"
        alt=""
        aria-hidden="true"
        className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] object-contain opacity-[0.18] mix-blend-multiply pointer-events-none select-none"
      />

      {/* Single Clean Top Tiranga Ribbon */}
      <div className="h-1 w-full tiranga-strip relative z-10" />

      {/* Balanced Modern Glass Header */}
      <header className="relative z-10 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl w-full mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Left Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-white ring-2 ring-slate-200 shadow-sm shrink-0 p-0.5 flex items-center justify-center">
              <img src="/images/apki-bari-logo.jpg" alt="Aapki Bari" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-bold text-base text-[#0A1F44] block leading-none">Aapki Bari</span>
              <span className="text-[11px] text-[#138808] font-semibold block mt-0.5">
                Powered by Bigchamp
              </span>
            </div>
          </div>

          {/* Right Card Badge & Sign Out */}
          <div className="flex items-center gap-2.5">
            {initialProfile?.card_number && (
              <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-[11px] font-mono font-semibold text-[#0A1F44]">
                {initialProfile.card_number}
              </span>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition shadow-sm"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Open, Wide, Airy Centered Flow */}
      <main className="relative z-10 flex-1 px-6 py-10 sm:py-14 flex items-center">
        {flowBody}
      </main>
    </div>
  );
}
