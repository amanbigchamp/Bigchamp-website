import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Award,
  Zap,
  Building2,
  Activity,
  CreditCard,
  CheckCircle2,
  Menu,
  X,
  Sparkles,
  Phone,
  ChevronDown,
  Plus,
  Minus,
  Check,
  Star,
  Compass,
  Trophy,
  Truck,
  HeartHandshake,
  GraduationCap,
  Shield,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useSettingsStore } from '../../store/settingsStore';
import { CinematicHeader } from '../../components/navigation/CinematicHeader';
import { CinematicFooter } from '../../components/navigation/CinematicFooter';
import OrbitalFlowShowcase from '../../components/home/OrbitalFlowShowcase';

// ── 1. LAYER 1: ARMED FORCES & DEFENSE CADETS ──────────────────────────────
const DEFENSE_FLOW_IMAGES = [
  {
    src: '/assets/landing/army_infantry.jpg',
    title: 'Indian Army Mountain Infantry',
    subtitle: 'Tactical Combat Patrol & High Altitude',
    tag: 'INDIAN ARMY',
    desc: 'Specialized high-traction combat footwear, tactical rucksacks, weighted fitness vests, and physical endurance conditioning.',
  },
  {
    src: '/assets/landing/army_airforce.jpg',
    title: 'Indian Air Force Fighter Squadron',
    subtitle: 'Pilot Precision & G-Force Conditioning',
    tag: 'AIR FORCE',
    desc: 'High-altitude reflex enhancement gear, tactical hydration packs, and specialized athletic fitness modules.',
  },
  {
    src: '/assets/landing/army_navy_ship.jpg',
    title: 'Indian Navy Guided-Missile Destroyer',
    subtitle: 'Deep Blue Maritime Combat Officers',
    tag: 'INDIAN NAVY',
    desc: 'Seaborne physical fitness equipment, non-slip marine combat shoes, and endurance conditioning accessories.',
  },
  {
    src: '/assets/landing/army_girls_cadets.jpg',
    title: 'Agniveer Girls & Women Cadets',
    subtitle: 'Obstacle Course & Tactical Drill Readiness',
    tag: 'WOMEN DEFENSE',
    desc: 'Dedicated academy physical training kits, agility training hurdles, and sports rehabilitation support for women defense cadets.',
  },
  {
    src: '/assets/landing/army_academy_pop.jpg',
    title: 'NDA & IMA Cadets Passing Out Parade',
    subtitle: 'Gentlemen Cadets Drill & Ceremonial Salute',
    tag: 'ACADEMY POP',
    desc: 'Ceremonial parade uniform drill, stamina conditioning, razor-sharp discipline, and subsidized academy stays.',
  },
  {
    src: '/assets/landing/army_para_sf.jpg',
    title: 'Special Forces Strike Commandos',
    subtitle: 'High-Altitude Mountain Tactical Operations',
    tag: 'PARA SF',
    desc: 'Elite tactical assault gear, weighted rucksacks, combat boots, and high-altitude endurance conditioning.',
  },
  {
    src: '/assets/landing/army_tank_corps.jpg',
    title: 'Indian Army Armoured Corps & Battle Tanks',
    subtitle: 'T-90 Bhishma Firepower & High Mobility',
    tag: 'ARMOURED CORPS',
    desc: 'Armoured regiment training gear, shock-absorbent tactical boots, and heavy terrain endurance conditioning.',
  },
  {
    src: '/assets/landing/army_navy_marcos.jpg',
    title: 'MARCOS Marine Combat Divers',
    subtitle: 'Amphibious Coastal Boarding & Special Ops',
    tag: 'MARCOS DIVERS',
    desc: 'Tactical dive equipment, rapid-extraction maritime gear, combat flotation vests, and tactical fins.',
  },
];

// ── 2. LAYER 2: ATHLETES (AGE 10 TO 25 YEARS) ───────────────────────────────
const ATHLETE_FLOW_IMAGES = [
  {
    src: '/assets/landing/athlete_youth_sprint.jpg',
    title: 'Grassroots Track Sprinter (Age 10-11)',
    subtitle: 'School Track & First Selection Trials',
    tag: 'AGE 10 · GRASSROOTS',
    desc: 'Foundational running shoes, junior cricket bats, flexible training wear, and safe youth sports nutrition.',
  },
  {
    src: '/assets/landing/athlete_12yo_football.jpg',
    title: 'Junior Academy Striker (Age 12)',
    subtitle: 'Youth Pitch Drills & Ball Control',
    tag: 'AGE 12 · FOOTBALL',
    desc: 'High-traction youth football cleats, agility training cones, shin guards, and hydration packs.',
  },
  {
    src: '/assets/landing/athlete_14yo_cricket.jpg',
    title: 'Cricket Academy Batsman (Age 14)',
    subtitle: 'District Matches & Tournament Willow',
    tag: 'AGE 14 · CRICKET',
    desc: 'Grade-1 English and Kashmir willow, high-impact leg guards, lightweight batting gloves, and coach-certified helmets.',
  },
  {
    src: '/assets/landing/athlete_15yo_badminton.jpg',
    title: 'Badminton Smash Prodigy (Age 15)',
    subtitle: 'Indoor Court Footwork & Powerful Smashes',
    tag: 'AGE 15 · BADMINTON',
    desc: 'Carbon graphite rackets, non-marking indoor court shoes, quick-dry performance tees, and recovery bands.',
  },
  {
    src: '/assets/landing/athlete_16yo_swimmer.jpg',
    title: 'Championship Butterfly Swimmer (Age 16)',
    subtitle: 'Competition Pool Laps & Endurance Conditioning',
    tag: 'AGE 16 · SWIMMING',
    desc: 'Hydrodynamic competition goggles, silicone racing caps, resistance paddles, and sports physio conditioning.',
  },
  {
    src: '/assets/landing/athlete_20yo_sprinter.jpg',
    title: 'Olympic 100m Final Sprinter (Age 20)',
    subtitle: 'Starting Block Explosion & Peak Velocity',
    tag: 'AGE 20 · SPRINT',
    desc: 'Sprint spikes with lightweight carbon chassis, sports physio injury recovery, and verified dormitory stays near state stadiums.',
  },
  {
    src: '/assets/landing/athlete_22yo_boxer.jpg',
    title: 'Ring Combat Champion (Age 22)',
    subtitle: 'Gold Medal Middleweight Boxing Bout',
    tag: 'AGE 22 · BOXING',
    desc: 'Triple-layer foam boxing gloves, headgear, non-slip boxing boots, and fast hand wrap sets for intense sparring.',
  },
  {
    src: '/assets/landing/athlete_25yo_champion.jpg',
    title: 'Olympic Gold Medal Winner (Age 25)',
    subtitle: 'Championship Victory & World Podium Pinnacle',
    tag: 'AGE 25 · PODIUM GOLD',
    desc: 'Championship podium kit, elite physiological conditioning, recovery cryo therapy, and athlete VIP network.',
  },
];

// ── 3. LAYER 3: STUDENTS & FUTURE LEADERS (SCHOOL TO IAS, DOCTOR, ENGINEER) ──
const STUDENT_FLOW_IMAGES = [
  {
    src: '/assets/landing/student_school_kids.jpg',
    title: 'School Achievers & Uniform Scholars',
    subtitle: 'Morning Assemblies, Sports Day & Olympiads',
    tag: 'SCHOOL LEVEL',
    desc: 'Ergonomic school backpacks, lightweight running shoes, foundational badminton kits, and hydration flasks.',
  },
  {
    src: '/assets/landing/student_science_lab.jpg',
    title: 'High-School & University Science Lab',
    subtitle: 'Chemistry Formulations & Physics Apparatus',
    tag: 'SCIENCE & LAB',
    desc: 'Safety lab coats, protective eye shields, analytical instruments, and student STEM innovation grants.',
  },
  {
    src: '/assets/landing/student_ias_aspirant.jpg',
    title: 'UPSC & IAS Civil Service Aspirants',
    subtitle: 'Dedicated Library Study & Focus Conditioning',
    tag: 'UPSC · CIVIL SERVICES',
    desc: 'Ergonomic lumbar support chairs, posture correctors, blue-cut study eyewear, and verified quiet dorms near coaching hubs.',
  },
  {
    src: '/assets/landing/student_engineer_tech.jpg',
    title: 'Software Developers & Tech Innovators',
    subtitle: 'Algorithmic Coding & Production Systems',
    tag: 'TECH & CODE',
    desc: 'Anti-fatigue wrist support, blue-light filtering gear, high-energy focus nutrition, and developer community discounts.',
  },
  {
    src: '/assets/landing/student_doctor.jpg',
    title: 'Medical Scholars & AIIMS Doctors',
    subtitle: 'Clinical Rotations & Anatomy Labs',
    tag: 'MEDICINE · AIIMS',
    desc: 'Comfort standing footwear for 14-hour hospital rotations, stamina supplements, and premium athlete hostel accommodation.',
  },
  {
    src: '/assets/landing/student_ias_officers.jpg',
    title: 'IAS Officers & Public Administrators',
    subtitle: 'National Governance, District Leadership & Policy',
    tag: 'IAS OFFICERS',
    desc: 'Executive transit lounges, administrative conference stays, ergonomic travel folios, and civil servant network.',
  },
  {
    src: '/assets/landing/student_isro_aerospace.jpg',
    title: 'ISRO Aerospace & Cleanroom Scientists',
    subtitle: 'Chandrayaan & Deep Space Satellite Assembly',
    tag: 'AEROSPACE & ISRO',
    desc: 'Precision scientific cleanroom wear, posture ergonomics, analytical focus nutrition, and student research transit stays.',
  },
  {
    src: '/assets/landing/student_advocate_law.jpg',
    title: 'High Court Advocates & Moot Court Scholars',
    subtitle: 'Constitutional Law, Oral Arguments & Legal Chambers',
    tag: 'LAW & ADVOCACY',
    desc: 'Ergonomic library reading stands, posture cushions, transit stays near high court complexes, and legal student passes.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const { items } = useCartStore();
  const { getBusinessRules, getSiteContact, fetchSettings } = useSettingsStore();

  const rules = getBusinessRules();
  const siteContact = getSiteContact();
  const cartCount = items.reduce((total, item) => total + (item.qty || item.quantity || 1), 0);

  const [contactInput, setContactInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const handleLeadSubmit = (e) => {
    e.preventDefault();
    if (!contactInput.trim()) {
      toast.error('Please enter your WhatsApp number or email address');
      return;
    }
    setIsSubmitted(true);
    toast.success('Thank you! A BIGCHAMP athletic specialist will connect shortly.');
    setContactInput('');
  };

  // Featured Product Cards with verified real Cloudinary/local images
  const showcaseProducts = [
    {
      id: 1,
      title: 'Pro Kashmir Willow Cricket Bat',
      subtitle: 'Handcrafted Grade-1 · Massive Sweet Spot',
      price: '₹1,899',
      mrp: '₹2,999',
      image: 'https://res.cloudinary.com/ibq3zgu8/image/upload/v1793031740/bigchamp/products/prod_bb5773fb3301.jpg',
      badge: 'Top Seller',
      link: '/store?search=bat',
    },
    {
      id: 2,
      title: 'Match-Pro Tournament Football',
      subtitle: 'Thermo-Bonded Seamless · FIFA Spec',
      price: '₹999',
      mrp: '₹1,599',
      image: 'https://res.cloudinary.com/ibq3zgu8/image/upload/v1793031731/bigchamp/products/prod_615e0bf0fe1b.jpg',
      badge: 'Match Ready',
      link: '/store?search=football',
    },
    {
      id: 3,
      title: 'Sprint-X Track Spikes & Shoes',
      subtitle: 'Sprint Track Spike & Trail Cushion',
      price: '₹2,199',
      mrp: '₹3,999',
      image: 'https://res.cloudinary.com/ibq3zgu8/image/upload/v1793031727/bigchamp/products/prod_04d47c2d2d11.jpg',
      badge: 'High Traction',
      link: '/store?search=shoes',
    },
    {
      id: 4,
      title: 'Carbon Pro Badminton Racket',
      subtitle: 'Lightweight Graphite · High String Tension',
      price: '₹1,899',
      mrp: '₹3,299',
      image: 'https://res.cloudinary.com/ibq3zgu8/image/upload/v1793031738/bigchamp/products/prod_5c6a0e7b3536.jpg',
      badge: 'Tournament Pro',
      link: '/store?search=racket',
    },
  ];

  return (
    <div className="landing-root bg-[#fbfcfb] text-[#18384e] font-sans overflow-x-hidden selection:bg-[#efb7a6] selection:text-[#18384e] min-h-screen relative">
      {/* ── Brand Styling System: Light Editorial Canvas + Terracotta + Deep Navy ── */}
      <style>{`
        :root {
          --brand-cyan: #2f7d94;
          --brand-cyan-glow: rgba(47, 125, 148, 0.28);
          --brand-cyan-deep: #245d72;
          --brand-terracotta: #d97862;
          --text-navy: #18384e;
          --text-muted: #667883;
          --card-bg: rgba(255, 255, 255, 0.94);
          --card-border: #dde5e4;
          --font-display: 'Syne', system-ui, -apple-system, sans-serif;
          --font-body: 'Inter', system-ui, -apple-system, sans-serif;
        }

        .font-syne {
          font-family: var(--font-display);
        }

        /* Ambient Lighting Canvas Mesh */
        .ambient-mesh {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background:
            radial-gradient(circle at 88% 8%, rgba(129, 174, 189, 0.16), transparent 28rem),
            radial-gradient(circle at 12% 40%, rgba(217, 120, 98, 0.08), transparent 32rem),
            radial-gradient(circle at 80% 75%, rgba(47, 125, 148, 0.08), transparent 32rem),
            linear-gradient(180deg, #fbfcfb 0%, #f4f7f5 50%, #f7f9fb 100%) !important;
        }

        /* Typography */
        .k-tag {
          letter-spacing: 0.20em;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          margin-bottom: 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .heading-hero {
          font-family: var(--font-display);
          line-height: 0.92;
          letter-spacing: -0.04em;
          text-transform: uppercase;
          font-weight: 950;
          font-size: clamp(48px, 7vw, 92px);
          color: #18384e;
        }

        .heading-section {
          font-family: var(--font-display);
          line-height: 1.08;
          letter-spacing: -0.03em;
          text-transform: uppercase;
          font-weight: 900;
          font-size: clamp(26px, 3.2vw, 40px);
          color: #18384e;
        }

        /* Liquid Metallic Accent */
        .g-chrome {
          background: linear-gradient(135deg, #18384e 0%, #315b70 55%, #18384e 100%) !important;
          -webkit-background-clip: text !important;
          -webkit-text-fill-color: transparent !important;
          display: inline-block;
        }

        /* Terracotta Cyan Accent */
        .g-cyan {
          background: linear-gradient(135deg, #d97862 0%, #e58b74 50%, #c96853 100%) !important;
          -webkit-background-clip: text !important;
          -webkit-text-fill-color: transparent !important;
          display: inline-block;
        }

        .g-defense {
          background: linear-gradient(135deg, #059669 0%, #10b981 50%, #047857 100%) !important;
          -webkit-background-clip: text !important;
          -webkit-text-fill-color: transparent !important;
          display: inline-block;
        }

        /* Glass Tile Backplates: Clean White Frosted Tiles */
        .glass-tile {
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid #dde5e4;
          border-radius: 24px;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s, box-shadow 0.3s;
          box-shadow: 0 16px 40px rgba(42, 76, 91, 0.08);
        }

        .glass-tile:hover {
          transform: translateY(-4px);
          border-color: rgba(47, 125, 148, 0.35);
          box-shadow: 0 20px 50px rgba(42, 76, 91, 0.12), 0 0 30px rgba(47, 125, 148, 0.08);
        }

        /* Section Ambient Backing */
        .section-backplate {
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid #dde5e4;
          border-radius: 28px;
          box-shadow: 0 16px 40px rgba(42, 76, 91, 0.08);
        }

        /* ── HERO COMPONENT STYLING ── */
        .bc-hero {
          min-height: auto;
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(360px, .85fr);
          align-items: center;
          gap: 40px;
          padding: 30px 44px;
          border: 1px solid #dde5e4;
          border-radius: 36px;
          background: linear-gradient(135deg, rgba(255,255,255,.98) 0%, rgba(245,248,246,.96) 100%);
          box-shadow: 0 24px 70px rgba(42, 76, 91, .10);
          overflow: hidden;
          position: relative;
        }

        .bc-hero-copy {
          position: relative;
          z-index: 3;
          max-width: 640px;
        }

        .bc-hero-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e3e8e6;
          border-radius: 999px;
          background: #fff;
          color: #2f7d94;
          padding: 8px 14px;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: .14em;
          text-transform: uppercase;
          box-shadow: 0 8px 24px rgba(42,76,91,.07);
        }

        .bc-hero h1 {
          margin: 18px 0 16px;
          display: flex;
          flex-direction: column;
          font-family: var(--font-display);
          font-size: clamp(48px, 5.4vw, 76px);
          line-height: .92;
          letter-spacing: -.05em;
          font-weight: 950;
          color: #18384e;
        }

        .bc-hero h1 strong {
          margin-top: 6px;
          color: #d97862;
          font-style: normal;
          font-weight: 950;
        }

        .bc-hero-copy > p {
          max-width: 540px;
          color: #667883;
          font-size: 15px;
          line-height: 1.65;
          margin: 0 0 22px;
        }

        .bc-primary-button,
        .bc-secondary-button {
          min-height: 50px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border-radius: 999px;
          padding: 0 24px;
          font-family: var(--font-display);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .08em;
          text-transform: uppercase;
          transition: .2s ease;
        }

        .bc-primary-button {
          border: 1px solid #d97862;
          background: #d97862;
          color: #fff;
          box-shadow: 0 12px 28px rgba(217,120,98,.22);
        }

        .bc-primary-button:hover {
          background: #c96853;
          transform: translateY(-2px);
          box-shadow: 0 16px 32px rgba(217,120,98,.30);
        }

        .bc-secondary-button {
          border: 1px solid #dce5e4;
          background: #fff;
          color: #18384e;
          box-shadow: 0 4px 16px rgba(42,76,91,.05);
        }

        .bc-secondary-button:hover {
          border-color: #81aebd;
          background: #f7faf9;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(42,76,91,.10);
        }

        .bc-pathways {
          margin-top: 20px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
          border-top: 1px solid #edf1ef;
          padding-top: 14px;
        }

        .bc-pathways > span {
          margin-right: 4px;
          color: #849187;
          font-size: 9.5px;
          font-weight: 900;
          letter-spacing: .12em;
          text-transform: uppercase;
        }

        .bc-pathway {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid #e1e7e5;
          border-radius: 999px;
          background: #fff;
          color: #526976;
          padding: 5px 10px;
          font-size: 10px;
          font-weight: 800;
          box-shadow: 0 2px 8px rgba(42,76,91,.04);
        }

        .bc-pathway > span:first-child {
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }

        .bc-hero-visual {
          position: relative;
          min-height: 480px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bc-hero-visual > img {
          position: absolute;
          z-index: 2;
          right: 20px;
          bottom: 0;
          width: 82%;
          height: 440px;
          border: 10px solid rgba(255,255,255,.90);
          border-radius: 240px 240px 32px 32px;
          object-fit: cover;
          box-shadow: 0 28px 60px rgba(42,76,91,.16);
        }

        .bc-hero-ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid #dce7e7;
          pointer-events: none;
        }

        .bc-hero-ring-one {
          width: 520px;
          height: 520px;
          right: -130px;
          top: -30px;
          box-shadow: inset 0 0 0 62px rgba(129,174,189,.08);
        }

        .bc-hero-ring-two {
          width: 340px;
          height: 340px;
          right: 200px;
          bottom: -120px;
        }

        .bc-hero-badge {
          position: absolute;
          z-index: 4;
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid #e2e8e6;
          border-radius: 18px;
          background: rgba(255,255,255,.96);
          color: #d97862;
          padding: 12px 16px;
          box-shadow: 0 16px 35px rgba(42,76,91,.12);
          backdrop-filter: blur(12px);
        }

        .bc-hero-badge div {
          display: flex;
          flex-direction: column;
        }

        .bc-hero-badge strong {
          color: #18384e;
          font-size: 13px;
          font-weight: 800;
        }

        .bc-hero-badge span {
          margin-top: 2px;
          color: #849187;
          font-size: 10px;
          font-weight: 600;
        }

        .bc-hero-badge-top { right: -12px; top: 64px; }
        .bc-hero-badge-bottom { left: 12px; bottom: 42px; }

        /* Ensure photo text inside moving cards stays razor sharp white */
        .orbital-showcase-container .text-white {
          color: #ffffff !important;
        }

        @media(max-width: 900px) {
          .bc-hero {
            min-height: auto;
            grid-template-columns: 1fr;
            padding: 40px 24px 28px;
          }
          .bc-hero-copy {
            max-width: 680px;
          }
          .bc-hero h1 {
            font-size: clamp(48px, 13vw, 72px);
          }
          .bc-hero-visual {
            min-height: 400px;
          }
          .bc-hero-visual > img {
            right: 50%;
            transform: translateX(50%);
            width: min(390px, 86%);
            height: 370px;
          }
          .bc-hero-badge-top { right: 4%; }
          .bc-hero-badge-bottom { left: 4%; }
        }

        @media(max-width: 560px) {
          .bc-hero { border-radius: 24px; padding: 28px 16px; }
          .bc-hero h1 { font-size: 46px; }
          .bc-pathways > span { width: 100%; }
          .bc-hero-visual { min-height: 330px; }
          .bc-hero-visual > img { height: 310px; }
          .bc-hero-badge-top { display: none; }
          .bc-hero-badge-bottom { left: 0; bottom: 12px; }
        }
      `}</style>

      {/* Ambient background mesh */}
      <div className="ambient-mesh" />

      {/* Cinematic Navigation Header */}
      <CinematicHeader />

      {/* Main Content Flow */}
      <main className="relative z-10 pt-20 sm:pt-24 space-y-16 lg:space-y-24">
        {/* ==================================================================== */}
        {/* HERO SECTION: Editorial Master Piece with Arched Visual              */}
        {/* ==================================================================== */}
        <section id="top" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 pt-2 sm:pt-4">
          <div className="bc-hero">
            {/* Left Hero Content */}
            <div className="bc-hero-copy">
              <div className="bc-hero-kicker">
                <Sparkles className="w-3.5 h-3.5 text-[#d97862]" />
                <span>India's Integrated Sports, Defense &amp; Student Ecosystem</span>
              </div>

              <h1>
                <span className="whitespace-nowrap">BORN TO</span>
                <strong>WIN.</strong>
              </h1>

              <p>
                Empowering the guardians of our defense forces, championship athletes (age 10–25),
                and ambitious student achievers (IAS, IPS, Doctors) with tournament equipment,
                verified athlete dormitories, sports clinics, and all-access memberships.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/store" className="bc-primary-button">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Shop Sports Gear</span>
                </Link>

                <Link to="/membership" className="bc-secondary-button">
                  <Award className="w-4 h-4 text-[#d97862]" />
                  <span>Join ₹100 VIP Card</span>
                </Link>
              </div>

              <div className="bc-pathways">
                <span>Explore Pathways:</span>
                <a href="#defense" className="bc-pathway hover:border-emerald-300 transition-colors">
                  <span className="bg-emerald-500" />
                  <span>Armed Forces &amp; Cadets</span>
                </a>
                <a href="#competitors" className="bc-pathway hover:border-[#2f7d94] transition-colors">
                  <span className="bg-[#2f7d94]" />
                  <span>Championship Arena (10-25)</span>
                </a>
                <a href="#student" className="bc-pathway hover:border-amber-400 transition-colors">
                  <span className="bg-amber-500" />
                  <span>Academic Achievers</span>
                </a>
              </div>
            </div>

            {/* Right Hero Visual with Arched Photo and Orbiting Badges */}
            <div className="bc-hero-visual">
              <div className="bc-hero-ring bc-hero-ring-one" />
              <div className="bc-hero-ring bc-hero-ring-two" />

              <img
                src="/assets/banners/banner_fitness.jpg"
                alt="Elite Indian Athlete Training"
                onError={(e) => {
                  e.currentTarget.src = '/assets/landing/athlete_25yo_fitness.jpg';
                }}
              />

              <div className="bc-hero-badge bc-hero-badge-top">
                <Trophy className="w-5 h-5 text-[#2f7d94]" />
                <div>
                  <strong>Match Ready</strong>
                  <span>Top-Tier Willow &amp; Turf Spikes</span>
                </div>
              </div>

              <div className="bc-hero-badge bc-hero-badge-bottom">
                <Award className="w-5 h-5 text-[#d97862]" />
                <div>
                  <strong>₹100 VIP Pass</strong>
                  <span>Flat 10% Extra Cashback</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* TRUST PILLARS STRIP                                                  */}
        {/* ==================================================================== */}
        <section className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="glass-tile p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#2f7d94]" />
              </div>
              <div className="text-left">
                <div className="font-syne font-bold text-xs sm:text-sm text-[#18384e]">Match-Grade Certified</div>
                <div className="text-[11px] text-[#667883]">Tested By Professional Coaches</div>
              </div>
            </div>

            <div className="glass-tile p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="text-left">
                <div className="font-syne font-bold text-xs sm:text-sm text-[#18384e]">Sports Physio Approved</div>
                <div className="text-[11px] text-[#667883]">Doctor-Led Recovery Care</div>
              </div>
            </div>

            <div className="glass-tile p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-amber-600" />
              </div>
              <div className="text-left">
                <div className="font-syne font-bold text-xs sm:text-sm text-[#18384e]">Verified Athlete Hostels</div>
                <div className="text-[11px] text-[#667883]">Near Major Stadiums &amp; SAI Hubs</div>
              </div>
            </div>

            <div className="glass-tile p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5 text-[#d97862]" />
              </div>
              <div className="text-left">
                <div className="font-syne font-bold text-xs sm:text-sm text-[#18384e]">Free Express Delivery</div>
                <div className="text-[11px] text-[#667883]">On Orders Above ₹500</div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* LAYER 1: ARMED FORCES & DEFENSE CADETS                               */}
        {/* Content on LEFT, Moving Box on RIGHT                                  */}
        {/* ==================================================================== */}
        <section id="defense" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 lg:space-y-5 text-left">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-widest">
                  <Shield className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Layer 01 · Armed Forces &amp; Defense Cadets</span>
                </div>
              </div>

              <h2 className="heading-section !text-2xl sm:!text-3xl lg:!text-4xl !leading-tight">
                DEFENDING INDIA.<br />
                <span className="g-defense">SERVING THE BRAVE.</span>
              </h2>

              <p className="text-sm sm:text-base text-[#667883] leading-relaxed">
                Specialized military endurance gear, heavy-duty tactical training boots, weighted fitness vests,
                and physical conditioning apparatus. Dedicated support for the Indian Army, Indian Air Force,
                Indian Navy, Agniveer women cadets, and NDA academy aspirants.
              </p>

              {/* Special Defense Privilege Card */}
              <div className="glass-tile p-4 sm:p-5 border-l-4 border-l-emerald-600 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-syne font-bold text-sm text-[#18384e]">
                    Armed Forces Privilege Benefit
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold">
                    CODE: JAWAN
                  </span>
                </div>
                <p className="text-xs text-[#667883] leading-relaxed mb-3">
                  Flat 15% discount on all tactical endurance kits + subsidized dormitory stays near major regimental centers and SSB trial hubs across India.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-emerald-800">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Tri-Services Verified
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Agniveer Academy Grants
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Priority Transit Stays
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/store?category=defense"
                  className="bc-primary-button !bg-emerald-600 hover:!bg-emerald-700 !border-emerald-600"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Shop Defense Gear</span>
                </Link>
                <Link
                  to="/dormitory?type=defense"
                  className="bc-secondary-button hover:!border-emerald-400"
                >
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Regimental Stays</span>
                </Link>
              </div>
            </div>

            {/* Right Moving Showcase Box */}
            <div className="lg:col-span-6 w-full">
              <OrbitalFlowShowcase
                theme="defense"
                badge="ARMED FORCES &amp; CADETS"
                images={DEFENSE_FLOW_IMAGES}
              />
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* LAYER 2: ATHLETES (AGE 10 TO 25 YEARS)                               */}
        {/* Moving Box on LEFT, Content on RIGHT                                  */}
        {/* ==================================================================== */}
        <section id="competitors" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Moving Showcase Box */}
            <div className="lg:col-span-6 w-full order-2 lg:order-1">
              <OrbitalFlowShowcase
                theme="athlete"
                badge="ATHLETES (10 TO 25 YEARS)"
                images={ATHLETE_FLOW_IMAGES}
              />
            </div>

            {/* Right Content */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 lg:space-y-5 text-left order-1 lg:order-2">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-bold uppercase tracking-widest">
                  <Trophy className="w-3.5 h-3.5 text-[#2f7d94]" />
                  <span>Layer 02 · Athlete Age-Continuum (10 - 25 Years)</span>
                </div>
              </div>

              <h2 className="heading-section !text-2xl sm:!text-3xl lg:!text-4xl !leading-tight">
                FROM GRASSROOTS DREAMS<br />
                <span className="g-cyan">TO PODIUM GLORY.</span>
              </h2>

              <p className="text-sm sm:text-base text-[#667883] leading-relaxed">
                Nurturing Indian sporting talent at every defining milestone — from 10-year-old grassroots
                champions discovering their first drive, to 25-year-old international tournament competitors.
                Certified willow bats, FIFA-spec footballs, track sprint spikes, and precision sports physio.
              </p>

              {/* Special Athlete Privilege Card */}
              <div className="glass-tile p-4 sm:p-5 border-l-4 border-l-sky-500 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-syne font-bold text-sm text-[#18384e]">
                    Athlete Performance &amp; Physio Grants
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-mono font-bold">
                    CODE: CHAMPION
                  </span>
                </div>
                <p className="text-xs text-[#667883] leading-relaxed mb-3">
                  Direct factory access on match-ready athletic kits + certified sports physiotherapist injury consults + athlete dormitory booking near state stadiums.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-sky-800">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    Tournament Willow &amp; Spikes
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    Certified Sports Physio
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    Stadium Transit Stays
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to="/store" className="bc-primary-button !bg-[#18384e] hover:!bg-[#254d68] !border-[#18384e]">
                  <ShoppingBag className="w-4 h-4 text-amber-300" />
                  <span>Explore Sports Gear</span>
                </Link>
                <Link to="/physio" className="bc-secondary-button hover:!border-sky-400">
                  <Activity className="w-4 h-4 text-[#2f7d94]" />
                  <span>Book Sports Physio</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* LAYER 3: STUDENTS & FUTURE LEADERS (SCHOOL TO IAS & DOCTOR)          */}
        {/* Content on LEFT, Moving Box on RIGHT                                  */}
        {/* ==================================================================== */}
        <section id="student" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 lg:space-y-5 text-left">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase tracking-widest">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                  <span>Layer 03 · Students &amp; Academic Scholars</span>
                </div>
              </div>

              <h2 className="heading-section !text-2xl sm:!text-3xl lg:!text-4xl !leading-tight">
                FUELING AMBITION.<br />
                <span className="text-amber-600">SCHOOL TO UPSC &amp; AIIMS.</span>
              </h2>

              <p className="text-sm sm:text-base text-[#667883] leading-relaxed">
                Dedicated infrastructure for school students, competitive civil services scholars (UPSC, NDA,
                State PSC), NEET medical aspirants, and tech innovators. Combining ergonomic study aids,
                safe athlete hostels near examination centers, and community sports recreation.
              </p>

              {/* Student Pass Benefit Card */}
              <div className="glass-tile p-4 sm:p-5 border-l-4 border-l-amber-500 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-syne font-bold text-sm text-[#18384e]">
                    ₹100 Student All-Access Pass
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-mono font-bold">
                    STUDENT VIP
                  </span>
                </div>
                <p className="text-xs text-[#667883] leading-relaxed mb-3">
                  Get 10% Extra Cashback on all sports gear + 100 Cookey Joining Bonus + priority booking at verified quiet dormitories near major exam hubs (Delhi Mukherjee Nagar, Kota, Indore, Prayagraj).
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-amber-800">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    Verified Quiet Dorms
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    100 Cookey Bonus
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    Exam Transit Support
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/membership"
                  className="bc-primary-button !bg-amber-600 hover:!bg-amber-700 !border-amber-600"
                >
                  <Award className="w-4 h-4" />
                  <span>Join ₹100 Student Pass</span>
                </Link>
                <Link to="/dormitory" className="bc-secondary-button hover:!border-amber-400">
                  <Building2 className="w-4 h-4 text-amber-600" />
                  <span>Exam Hub Hostels</span>
                </Link>
              </div>
            </div>

            {/* Right Moving Showcase Box */}
            <div className="lg:col-span-6 w-full">
              <OrbitalFlowShowcase
                theme="student"
                badge="STUDENTS &amp; FUTURE LEADERS"
                images={STUDENT_FLOW_IMAGES}
              />
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* BIGCHAMP UNIFIED ECOSYSTEM BENTO GRID                                */}
        {/* ==================================================================== */}
        <section id="ecosystem" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 pt-4 pb-12 scroll-mt-24">
          <div className="text-center max-w-5xl mx-auto mb-8 space-y-2">
            <span className="k-tag text-[#2f7d94] mx-auto">
              <Compass className="w-3.5 h-3.5" />
              Unified Ecosystem
            </span>
            <h2 className="heading-section !text-2xl sm:!text-3xl lg:!text-4xl !leading-tight">
              FOUR VERTICALS.<br />
              <span className="g-chrome lg:whitespace-nowrap">ONE INTEGRATED DESTINATION.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#667883] max-w-2xl mx-auto leading-relaxed pt-1">
              Everything an aspiring champion, defense cadet, and competitive student needs under one unified platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Store */}
            <div className="glass-tile p-5 sm:p-6 flex flex-col justify-between text-left group hover:border-cyan-300 transition-all duration-300">
              <div>
                <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-6 h-6 text-[#2f7d94]" />
                </div>
                <div className="text-[10px] font-mono text-[#2f7d94] uppercase tracking-wider font-bold mb-1">
                  Vertical 01 · Commerce
                </div>
                <h3 className="font-syne font-bold text-base sm:text-lg text-[#18384e] mb-2">
                  Match-Grade Sports Gear
                </h3>
                <p className="text-xs text-[#667883] leading-relaxed mb-4">
                  Handcrafted cricket bats, match footballs, track sprint spikes, and defense training equipment tested by certified coaches.
                </p>
              </div>
              <Link
                to="/store"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18384e] group-hover:text-[#d97862] transition-colors pt-3 border-t border-slate-100"
              >
                <span>Shop Catalog</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* 2. Dormitories */}
            <div className="glass-tile p-5 sm:p-6 flex flex-col justify-between text-left group hover:border-amber-300 transition-all duration-300">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Building2 className="w-6 h-6 text-amber-600" />
                </div>
                <div className="text-[10px] font-mono text-amber-600 uppercase tracking-wider font-bold mb-1">
                  Vertical 02 · Stays
                </div>
                <h3 className="font-syne font-bold text-base sm:text-lg text-[#18384e] mb-2">
                  Verified Athlete Hostels
                </h3>
                <p className="text-xs text-[#667883] leading-relaxed mb-4">
                  Safe, affordable dormitories near SAI training centers, state tournament stadiums, and exam hubs across India.
                </p>
              </div>
              <Link
                to="/dormitory"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18384e] group-hover:text-[#d97862] transition-colors pt-3 border-t border-slate-100"
              >
                <span>Book Athlete Stay</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* 3. Physio */}
            <div className="glass-tile p-5 sm:p-6 flex flex-col justify-between text-left group hover:border-emerald-300 transition-all duration-300">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="text-[10px] font-mono text-emerald-600 uppercase tracking-wider font-bold mb-1">
                  Vertical 03 · Medical
                </div>
                <h3 className="font-syne font-bold text-base sm:text-lg text-[#18384e] mb-2">
                  Sports Physio &amp; Recovery
                </h3>
                <p className="text-xs text-[#667883] leading-relaxed mb-4">
                  Certified physiotherapy appointments, biomechanical assessments, injury rehabilitation, and athletic conditioning.
                </p>
              </div>
              <Link
                to="/physio"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18384e] group-hover:text-[#d97862] transition-colors pt-3 border-t border-slate-100"
              >
                <span>Consult Specialists</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* 4. Cookey */}
            <div className="glass-tile p-5 sm:p-6 flex flex-col justify-between text-left group hover:border-rose-300 transition-all duration-300">
              <div>
                <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Award className="w-6 h-6 text-[#d97862]" />
                </div>
                <div className="text-[10px] font-mono text-[#d97862] uppercase tracking-wider font-bold mb-1">
                  Vertical 04 · Rewards
                </div>
                <h3 className="font-syne font-bold text-base sm:text-lg text-[#18384e] mb-2">
                  Cookey &amp; Lucky Draw
                </h3>
                <p className="text-xs text-[#667883] leading-relaxed mb-4">
                  Earn Cookey tokens on every purchase and booking. Spend Cookey for tournament kit discounts and participate in prize draws.
                </p>
              </div>
              <Link
                to="/cookey"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18384e] group-hover:text-[#d97862] transition-colors pt-3 border-t border-slate-100"
              >
                <span>Claim Rewards</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* VIP PASS MEMBERSHIP SECTION                                          */}
        {/* ==================================================================== */}
        <section id="membership" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
          <div className="section-backplate p-8 sm:p-12 lg:p-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 text-[#d97862] border border-rose-200 text-[10px] font-bold uppercase tracking-widest">
                  <Award className="w-3.5 h-3.5" />
                  <span>All-Access Athlete Privilege</span>
                </div>

                <h2 className="heading-section">
                  BIGCHAMP VIP <span className="g-cyan">ATHLETE PASS.</span>
                </h2>

                <p className="text-base text-[#667883] leading-relaxed">
                  Join India’s premier sports &amp; student membership for just ₹100/year. Unlock flat 10%
                  cashback into your Bigchamp wallet on every order, earn 100 Cookey welcome tokens, and
                  enjoy priority booking across all verified dormitories.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center gap-2.5 text-xs text-[#18384e] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Flat 10% Wallet Cashback on all gear</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-[#18384e] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>100 Instant Cookey Bonus credited</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-[#18384e] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Priority athlete dormitory reservation</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-[#18384e] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Free quarterly online sports physio consult</span>
                  </div>
                </div>

                <div className="pt-4">
                  <Link to="/membership" className="bc-primary-button">
                    <Sparkles className="w-4 h-4" />
                    <span>Join Now for ₹100 / Year</span>
                  </Link>
                </div>
              </div>

              {/* VIP Card Visual */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm rounded-3xl p-7 bg-gradient-to-br from-[#18384e] via-[#244c66] to-[#122838] text-white shadow-2xl border-2 border-white/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-44 h-44 bg-[#d97862]/20 rounded-full blur-2xl" />
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                      <img src="/assets/brand_emblem_light_v2.png" alt="Bigchamp" className="h-8 w-auto filter drop-shadow-[0_2px_8px_rgba(255,255,255,0.2)]" />
                      <span className="font-syne font-black text-sm tracking-wider">BIGCHAMP</span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white/20 text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-sm">
                      VIP PASS
                    </span>
                  </div>

                  <div className="font-mono text-xs text-cyan-300 tracking-widest mb-1">ALL-ACCESS TIER</div>
                  <div className="font-syne font-bold text-lg text-white mb-6">CHAMPIONSHIP PRIVILEGE</div>

                  <div className="flex items-end justify-between pt-4 border-t border-white/15">
                    <div>
                      <div className="text-[10px] text-slate-300 uppercase">Annual Fee</div>
                      <div className="font-syne font-black text-2xl text-white">₹100<span className="text-xs font-normal text-slate-300">/yr</span></div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-emerald-400 font-bold uppercase">Active Status</div>
                      <div className="text-xs font-mono text-slate-300">Instant Activation</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================== */}
        {/* FREQUENTLY ASKED QUESTIONS                                           */}
        {/* ==================================================================== */}
        <section id="faq" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="k-tag text-[#2f7d94] mx-auto">
              Got Questions?
            </span>
            <h2 className="heading-section !text-2xl sm:!text-3xl lg:!text-4xl !leading-tight">
              FREQUENTLY ASKED <span className="g-cyan">QUESTIONS</span>
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {[
              {
                q: 'How does the ₹100 VIP Athlete Pass work?',
                a: 'The ₹100 VIP Pass gives you 365 days of all-access benefits: 10% instant wallet cashback on every purchase, 100 Cookey joining reward, priority booking for athlete hostels, and subsidized sports physiotherapy.',
              },
              {
                q: 'How do defense personnel & Agniveers claim benefits?',
                a: 'Defense personnel and Agniveer academy candidates can enter coupon code JAWAN at checkout to get an automatic 15% discount. For verified dormitory transit stays, simple military/academy ID verification applies.',
              },
              {
                q: 'Are the cricket bats and sports gear tournament certified?',
                a: 'Yes. All equipment is match-grade and sourced directly from certified makers (such as Kashmir & English Willow bat artisans). Gear is inspected and endorsed by BCCI & state level coaches before cataloging.',
              },
              {
                q: 'How are athlete dormitories verified?',
                a: 'All hostels listed under Bigchamp Stays undergo strict inspections for clean nutritional catering, quiet recovery environments, security, and proximity within 3 km of major sports complexes and competitive exam hubs.',
              },
              {
                q: 'What is Cookey and how do I use it?',
                a: 'Cookey is Bigchamp’s loyalty currency. You earn Cookey with every product purchase and verified hostel booking. You can redeem Cookey for direct cart discounts or enter lucky draws for championship equipment.',
              },
            ].map((faq, idx) => (
              <div
                key={idx}
                className="glass-tile overflow-hidden text-left"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="font-syne font-bold text-sm text-[#18384e]">{faq.q}</span>
                  <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-[#18384e]">
                    {openFaq === idx ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>

                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs text-[#667883] leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================== */}
        {/* CONNECT / LEAD INTAKE FORM                                           */}
        {/* ==================================================================== */}
        <section id="join" className="max-w-[1560px] mx-auto px-4 sm:px-8 lg:px-12 py-10 lg:py-16">
          <div className="section-backplate p-8 sm:p-14 text-center max-w-4xl mx-auto relative overflow-hidden">
            {/* Ambient subtle backglows */}
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#d97862]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#2f7d94]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-[#d97862] text-[10px] font-bold uppercase tracking-widest mx-auto mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#d97862]" />
                <span>Join The Ranks</span>
              </div>

              <h2 className="heading-section !text-2xl sm:!text-3xl lg:!text-4xl !leading-tight mb-4">
                BEGIN YOUR<br className="hidden sm:inline" />{' '}
                <span className="g-cyan">CHAMPIONSHIP JOURNEY.</span>
              </h2>

              <p className="text-sm sm:text-base text-[#667883] max-w-xl mx-auto leading-relaxed mb-8">
                Leave your WhatsApp number or email to receive customized kit recommendations,
                tournament stay updates, and defense/student privileges.
              </p>

              <form onSubmit={handleLeadSubmit} className="max-w-xl mx-auto">
                <div className="p-1.5 sm:p-2 rounded-full border border-slate-200/90 bg-white shadow-lg flex flex-col sm:flex-row items-center gap-2 focus-within:border-[#d97862] focus-within:ring-2 focus-within:ring-[#d97862]/20 transition-all">
                  <div className="flex items-center gap-2.5 px-4 py-2 sm:py-0 flex-1 w-full">
                    <Sparkles className="w-4 h-4 text-[#d97862] shrink-0 opacity-70" />
                    <input
                      type="text"
                      placeholder="WhatsApp Number or Email..."
                      value={contactInput}
                      onChange={(e) => setContactInput(e.target.value)}
                      className="w-full bg-transparent text-sm text-[#18384e] placeholder-slate-400 focus:outline-none font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bc-primary-button !min-h-[46px] !px-6 whitespace-nowrap cursor-pointer shrink-0 w-full sm:w-auto shadow-md"
                  >
                    <span>Connect With Coach</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Trust highlights below form */}
              <div className="flex flex-wrap items-center justify-center gap-6 mt-7 text-xs text-[#667883] font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Zero Spam Guarantee</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Direct Coach Call Back</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Priority Trial Allocations</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ==================================================================== */}
      {/* EDITORIAL LIGHT THEME FOOTER                                         */}
      {/* ==================================================================== */}
      {/* 10. RICHE ECOSYSTEM CINEMATIC FOOTER                                */}
      {/* ==================================================================== */}
      <CinematicFooter />
    </div>
  );
}
