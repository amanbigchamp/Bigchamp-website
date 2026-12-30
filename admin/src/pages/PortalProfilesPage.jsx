import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  Shield,
  Dumbbell,
  GraduationCap,
  Users,
  MapPin,
  Eye,
  X,
  Calendar,
  Award,
  Target,
  User as UserIcon,
} from 'lucide-react';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export default function PortalProfilesPage({ defaultTrack = 'ALL' }) {
  const [profiles, setProfiles] = useState([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({
    total_profiles: 0,
    by_track: {},
    by_gender: {},
    by_age_category: {},
    top_locations: [],
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [track, setTrack] = useState(defaultTrack);
  const [gender, setGender] = useState('ALL');
  const [ageCategory, setAgeCategory] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');

  const [selectedProfile, setSelectedProfile] = useState(null);

  useEffect(() => {
    setTrack(defaultTrack);
  }, [defaultTrack]);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (search.trim()) params.search = search.trim();
      if (track !== 'ALL') params.track = track;
      if (gender !== 'ALL') params.gender = gender;
      if (ageCategory !== 'ALL') params.age_category = ageCategory;
      if (stateFilter.trim()) params.state = stateFilter.trim();
      if (districtFilter.trim()) params.district = districtFilter.trim();

      const res = await api.get('/portal/admin/profiles', { params });
      const data = res.data || res;
      setProfiles(data.items || []);
      setTotal(data.total || 0);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      console.error('Failed to load portal profiles', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, [track, gender, ageCategory]);

  const ageKeys = ['U12', 'U14', 'U17', 'U19', 'U23', 'Senior (23+)'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
            Aapki Bari Portal • Separate Admin View
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Aspirant Profiles &amp; Auto-Grouped Parts
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Complete aspirant registrations collected from the Aapki Bari Portal — auto-grouped by Track, Gender, Age Category (from DOB), and State/District.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={fetchProfiles}
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh
        </Button>
      </div>

      {/* Track Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Total Portal Profiles</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total_profiles || 0}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
            <Users className="w-5 h-5" />
          </div>
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Army &amp; Defense</span>
            <p className="text-2xl font-bold text-orange-700 mt-1">{stats.by_track?.ARMY || 0}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
            <Shield className="w-5 h-5" />
          </div>
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Athletes &amp; Cricket</span>
            <p className="text-2xl font-bold text-blue-700 mt-1">{stats.by_track?.ATHLETE || 0}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-700">
            <Dumbbell className="w-5 h-5" />
          </div>
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Students &amp; Scholars</span>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.by_track?.STUDENT || 0}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
            <GraduationCap className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Auto-Grouped Parts: Age Categories + State/District */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Auto Age Categories (from DOB)
            </h3>
            <span className="text-[11px] text-slate-400">
              Boys: {stats.by_gender?.BOYS || 0} • Girls: {stats.by_gender?.GIRLS || 0}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ageKeys.map((k) => (
              <button
                key={k}
                onClick={() => setAgeCategory(ageCategory === k ? 'ALL' : k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  ageCategory === k
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {k}: <span className="font-bold">{stats.by_age_category?.[k] || 0}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Auto-Grouped State &amp; District Parts
          </h3>
          {stats.top_locations?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {stats.top_locations.map((loc) => (
                <span
                  key={loc.label}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700"
                >
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {loc.label}: <strong>{loc.count}</strong>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Location groups will appear once aspirants complete profiles.</p>
          )}
        </Card>
      </div>

      {/* Filters Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchProfiles()}
              placeholder="Search name, Card No., mobile, school..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
            />
          </div>

          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="ALL">All Tracks</option>
            <option value="ARMY">Army &amp; Defense</option>
            <option value="ATHLETE">Athlete / Cricket</option>
            <option value="STUDENT">Student / Study</option>
          </select>

          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="ALL">All Genders</option>
            <option value="BOYS">Boys</option>
            <option value="GIRLS">Girls</option>
          </select>

          <input
            type="text"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            placeholder="Filter State..."
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
          />

          <div className="flex gap-2">
            <input
              type="text"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              placeholder="District..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
            />
            <Button size="sm" onClick={fetchProfiles}>
              Filter
            </Button>
          </div>
        </div>
      </Card>

      {/* Profiles Table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">
            Showing {profiles.length} of {total} Aspirant Profiles
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading aspirant profiles...</div>
        ) : profiles.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No completed aspirant profiles match the selected filters yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Aspirant</th>
                  <th className="py-3 px-4">Card No.</th>
                  <th className="py-3 px-4">Track &amp; Target</th>
                  <th className="py-3 px-4">Age Cat.</th>
                  <th className="py-3 px-4">State / District</th>
                  <th className="py-3 px-4">Qualification</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {profiles.map((p) => (
                  <tr key={p.id || p.user_id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                          {p.live_photo ? (
                            <img src={p.live_photo} alt={p.full_name} className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{p.full_name}</p>
                          <p className="text-[11px] text-slate-500">{p.mobile} • {p.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                      {p.card_number || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold text-[11px]">
                        {p.track} • {p.gender}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {p.sub_track}{p.sport_role ? ` (${p.sport_role})` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                        {p.age_category || '-'}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">{p.dob}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800">{p.district}, {p.state}</p>
                      <p className="text-[11px] text-slate-400 font-mono">PIN: {p.pincode}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800">{p.qualification}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-[180px]">
                        {p.institution} ({p.current_class})
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedProfile(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-black"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Full Profile Detail Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center">
                  {selectedProfile.live_photo ? (
                    <img src={selectedProfile.live_photo} alt={selectedProfile.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-5 h-5 text-slate-400" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">{selectedProfile.full_name}</h2>
                  <p className="text-xs font-mono text-slate-500">{selectedProfile.card_number}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfile(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500">Track &amp; Category</span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {selectedProfile.track} • {selectedProfile.gender} • {selectedProfile.sub_track}
                    {selectedProfile.sport_role ? ` (${selectedProfile.sport_role})` : ''}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-700 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> DOB &amp; Age Category
                  </span>
                  <p className="font-bold text-emerald-800 mt-0.5">
                    {selectedProfile.age_category} ({selectedProfile.age} yrs) • DOB: {selectedProfile.dob}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500">Contact</span>
                  <p className="font-semibold text-slate-900 mt-0.5">{selectedProfile.mobile}</p>
                  <p className="text-slate-500">{selectedProfile.email}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-500">State / District / Pincode</span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedProfile.district}, {selectedProfile.state} — {selectedProfile.pincode}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block">Qualification &amp; Education</span>
                <p className="font-bold text-slate-900 mt-0.5">
                  {selectedProfile.qualification} — {selectedProfile.institution}
                </p>
                <p className="text-slate-600 mt-0.5">
                  Class / Course: {selectedProfile.current_class} • Year: {selectedProfile.passing_year}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-orange-600" /> Achievements
                  </span>
                  <p className="text-slate-800 mt-0.5 whitespace-pre-line">
                    {selectedProfile.achievements || 'Not provided'}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/70">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-emerald-700" /> Currently Doing &amp; Future Goal
                  </span>
                  <p className="text-slate-700 mt-0.5">Now: {selectedProfile.current_activity || '-'}</p>
                  <p className="font-bold text-slate-900 mt-0.5">Goal: {selectedProfile.future_goal}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
