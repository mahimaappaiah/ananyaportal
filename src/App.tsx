import React, { useState, useEffect, useRef } from 'react';
import { 
  Check, 
  Lock, 
  AlertCircle, 
  Download, 
  Copy, 
  X,
  FileText,
  User,
  Phone,
  Shield,
  Clock,
  ArrowRight,
  ChevronDown,
  Search,
  Globe
} from 'lucide-react';
import { generateCaptivePortalHtml } from './utils/templateGenerator';

interface Country {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
  placeholder: string;
  formatType: string;
  sampleName: string;
  samplePhone: string;
}

const COUNTRIES: Country[] = [
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', dialCode: '+234', placeholder: '802 555 0148', formatType: 'NG', sampleName: 'Mira Okafor', samplePhone: '802 555 0148' },
  { code: 'US', name: 'United States', flag: '🇺🇸', dialCode: '+1', placeholder: '201 555 0123', formatType: 'US', sampleName: 'John Doe', samplePhone: '201 555 0123' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', dialCode: '+44', placeholder: '7911 123456', formatType: 'UK', sampleName: 'Oliver Smith', samplePhone: '7911 123456' },
  { code: 'IN', name: 'India', flag: '🇮🇳', dialCode: '+91', placeholder: '98765 43210', formatType: 'IN', sampleName: 'Aarav Patel', samplePhone: '98765 43210' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', dialCode: '+27', placeholder: '82 123 4567', formatType: 'ZA', sampleName: 'Thabo Ndlovu', samplePhone: '82 123 4567' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', dialCode: '+54', placeholder: '9 11 5555 1234', formatType: 'AR', sampleName: 'Santiago Gómez', samplePhone: '9 11 5555 1234' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', dialCode: '+55', placeholder: '11 98765 4321', formatType: 'BR', sampleName: 'Lucas Silva', samplePhone: '11 98765 4321' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', dialCode: '+254', placeholder: '712 345678', formatType: 'KE', sampleName: 'Mwangi Kamau', samplePhone: '712 345678' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', dialCode: '+20', placeholder: '10 1234 5678', formatType: 'EG', sampleName: 'Youssef El-Masry', samplePhone: '10 1234 5678' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dialCode: '+971', placeholder: '50 123 4567', formatType: 'AE', sampleName: 'Zayed Al-Mansoori', samplePhone: '50 123 4567' },
];

const formatPhoneNumber = (value: string, formatType: string): string => {
  let digits = value.replace(/\D/g, '');
  
  if (formatType === 'US') {
    if (digits.length > 10) digits = digits.slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  
  if (formatType === 'NG' || formatType === 'ZA' || formatType === 'KE') {
    if (digits.length > 10) digits = digits.slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  
  if (formatType === 'IN') {
    if (digits.length > 10) digits = digits.slice(0, 10);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  if (formatType === 'UK') {
    if (digits.length > 11) digits = digits.slice(0, 11);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  if (formatType === 'AR') {
    if (digits.length > 13) digits = digits.slice(0, 13);
    if (digits.length <= 1) return digits;
    if (digits.length <= 3) return `${digits.slice(0, 1)} ${digits.slice(1)}`;
    if (digits.length <= 7) return `${digits.slice(0, 1)} ${digits.slice(1, 3)} ${digits.slice(3)}`;
    return `${digits.slice(0, 1)} ${digits.slice(1, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`;
  }

  if (formatType === 'BR') {
    if (digits.length > 11) digits = digits.slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 2)} ${digits.slice(2)}`;
    return `${digits.slice(0, 2)} ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }

  // Default fallback
  if (digits.length > 15) digits = digits.slice(0, 15);
  return digits.replace(/(\d{3})(?=\d)/g, '$1 ');
};

export default function App() {
  // Cursor follow refs
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [consentOn, setConsentOn] = useState(false);
  
  // Country dropdown states
  const [selectedCountry, setSelectedCountry] = useState<Country>(COUNTRIES[0]);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState('');
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  // Filter countries list based on search input
  const filteredCountries = COUNTRIES.filter(c => 
    c.name.toLowerCase().includes(countrySearchQuery.toLowerCase()) ||
    c.dialCode.includes(countrySearchQuery) ||
    c.code.toLowerCase().includes(countrySearchQuery.toLowerCase())
  );

  // Close country dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Update country and apply appropriate formatting to the phone state
  const selectCountryAndFormat = (country: Country) => {
    setSelectedCountry(country);
    setPhone(prev => formatPhoneNumber(prev, country.formatType));
    setIsCountryDropdownOpen(false);
    setCountrySearchQuery('');
  };

  // Interactive flow & Status
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectStatus, setConnectStatus] = useState<'idle' | 'authenticating' | 'connected' | 'online'>('idle');
  const [showConnectedModal, setShowConnectedModal] = useState(false);
  
  // Modals for Links
  const [activeLinkModal, setActiveLinkModal] = useState<'terms' | 'privacy' | 'acknowledgment' | null>(null);
  
  // Developer Exporter Panel
  const [showExporter, setShowExporter] = useState(false);
  const [copied, setCopied] = useState(false);
  const [simulationMode, setSimulationMode] = useState<'normal' | 'error_network' | 'error_backend'>('normal');
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Mouse Follow Effect using requestAnimationFrame (60 FPS, Zero React Re-renders)
  useEffect(() => {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let dotX = targetX;
    let dotY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let glowX = targetX;
    let glowY = targetY;
    let isMoving = false;

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      isMoving = true;
      if (glowRef.current) glowRef.current.style.opacity = '1';
      if (dotRef.current) dotRef.current.style.opacity = '1';
      if (ringRef.current) ringRef.current.style.opacity = '1';
    };

    const handleMouseLeave = () => {
      if (glowRef.current) glowRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    let animationFrameId: number;
    const updatePositions = () => {
      if (isMoving) {
        dotX += (targetX - dotX) * 0.45;
        dotY += (targetY - dotY) * 0.45;
        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
        }

        ringX += (targetX - ringX) * 0.12;
        ringY += (targetY - ringY) * 0.12;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        }

        glowX += (targetX - glowX) * 0.06;
        glowY += (targetY - glowY) * 0.06;
        if (glowRef.current) {
          glowRef.current.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;
        }
      }
      animationFrameId = requestAnimationFrame(updatePositions);
    };

    animationFrameId = requestAnimationFrame(updatePositions);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // 2. OTP Countdown timer logic
  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  // 3. Format Phone Number based on selected country
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value, selectedCountry.formatType);
    setPhone(formatted);
  };

  // 4. Format OTP input
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(v);
  };

  // 5. Send OTP action
  const handleSendOtp = () => {
    setOtpSent(true);
    setCountdown(30);
    setTimeout(() => {
      const otpInput = document.getElementById('otpInput');
      if (otpInput) otpInput.focus();
    }, 100);
  };

  // 6. One-tap autocomplete and trigger flow (adapts to selected country)
  const handleOneTap = () => {
    setName(selectedCountry.sampleName);
    setPhone(selectedCountry.samplePhone);
    setConsentOn(true);
    setOtpSent(true);
    setCountdown(30);
    setTimeout(() => {
      const otpInput = document.getElementById('otpInput');
      if (otpInput) otpInput.focus();
    }, 100);
  };

  // 7. Form validation logic
  const isNameValid = name.trim().length >= 2;
  const isPhoneValid = phone.replace(/\D/g, '').length >= 8;
  const isOtpValid = !otpSent || otp.replace(/\D/g, '').length === 6;
  const isFormValid = isNameValid && isPhoneValid && isOtpValid && consentOn;
  const isOtpBtnEnabled = isPhoneValid && !otpSent;

  // 8. Handle Submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setErrorMessage('');
    setIsConnecting(true);
    setConnectStatus('authenticating');

    setTimeout(() => {
      if (simulationMode === 'error_network') {
        setIsConnecting(false);
        setConnectStatus('idle');
        setErrorMessage('Gateway Connection Timeout. AXIONIX failed to complete the 3-way handshake with the client device. Please check your WiFi connection.');
      } else if (simulationMode === 'error_backend') {
        setIsConnecting(false);
        setConnectStatus('idle');
        setErrorMessage('Authentication Offline. The AXIONIX cloud services are momentarily unavailable. Please try again.');
      } else {
        setConnectStatus('connected');
        setTimeout(() => {
          setConnectStatus('online');
          setIsConnecting(false);
          setShowConnectedModal(true);
        }, 600);
      }
    }, 1400);
  };

  const handleRetrySubmit = () => {
    setErrorMessage('');
  };

  // Raw HTML generation for ESP32 with updated Dark Glass design matching the new UI perfectly
  const rawHtmlForEsp32 = generateCaptivePortalHtml({
    storeName: 'AXIONIX GUEST',
    logoText: 'AX',
    welcomeHeadline: 'almost',
    welcomeSubtitle: 'Verify your identity to unlock full-speed internet access on this network. Takes less than a minute.',
    primaryColor: '#ff9a6b',
    successColor: '#19d4a8',
    bgGradientStart: '#000000',
    bgGradientEnd: '#0d0d0f',
    redirectUrl: 'https://axionix.com/success',
    sessionMinutes: 60,
    benefits: [
      '● 12,408 guests connected today',
      '● Avg. handshake 1.2s'
    ],
    termsText: '<h3>Acceptable Use Policy</h3><p>You agree not to use the guest WiFi network to access malicious, illegal, or bandwidth-intensive torrent sites. Throttling is applied automatically to maintain high speeds for all retail guests.</p>',
    privacyText: '<h3>Privacy & Licensing Policy</h3><p>AXIONIX Ltd. serves as the primary data controller. We protect your privacy and encrypt all gateway transactions using modern WPA3 standards. All log records are purged from local memory database after 90 days.</p>'
  }, simulationMode);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(rawHtmlForEsp32);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([rawHtmlForEsp32], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-black text-[#f4f1ea] font-sans selection:bg-[#ff9a6b]/30 selection:text-white">
      
      {/* 21st & Custom CSS styles for liquid backdrop drift, glow effects, custom scroll, and animations */}
      <style>{`
        @keyframes glossDrift {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(40px, 30px, 0); }
        }
        @keyframes morphWater {
          0% { border-radius: 40% 60% 70% 30% / 45% 45% 55% 55%; }
          50% { border-radius: 70% 30% 50% 50% / 60% 40% 60% 40%; }
          100% { border-radius: 30% 70% 40% 60% / 50% 50% 50% 50%; }
        }
        @keyframes marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes pulseDot {
          0% { box-shadow: 0 0 0 0 rgba(25, 212, 168, 0.5); }
          70% { box-shadow: 0 0 0 10px rgba(25, 212, 168, 0); }
          100% { box-shadow: 0 0 0 0 rgba(25, 212, 168, 0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.96) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes strokeCheck {
          to { stroke-dashoffset: 0; }
        }

        .fluid-bg {
          position: fixed; inset: 0; overflow: hidden; z-index: 0; background: #000000; pointer-events: none;
        }
        .gloss-circle {
          position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.22; mix-blend-mode: screen; will-change: transform, opacity;
        }
        .g1 {
          width: 680px; height: 680px; left: -160px; top: -180px;
          background: radial-gradient(circle at 50% 50%, rgba(180, 185, 205, 0.9), transparent 70%);
          animation: glossDrift 24s ease-in-out infinite;
        }
        .g2 {
          width: 760px; height: 760px; right: -200px; top: -160px;
          background: radial-gradient(circle at 50% 50%, rgba(120, 125, 145, 0.85), transparent 70%);
          animation: glossDrift 30s ease-in-out infinite reverse;
        }
        .g3 {
          width: 620px; height: 620px; left: 35%; bottom: -220px;
          background: radial-gradient(circle at 50% 50%, rgba(200, 205, 225, 0.7), transparent 70%);
          animation: glossDrift 28s ease-in-out infinite;
        }
        .cursor-glow-div {
          position: absolute; width: 520px; height: 520px; border-radius: 50%;
          background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.10), transparent 65%);
          filter: blur(40px); mix-blend-mode: screen; opacity: 0;
          pointer-events: none; will-change: transform, opacity;
          transition: opacity .4s ease;
        }
        .cursor-dot-div {
          position: fixed; top: 0; left: 0; width: 10px; height: 10px; border-radius: 50%;
          background: #ff9a6b; mix-blend-mode: screen; pointer-events: none; z-index: 60;
          box-shadow: 0 0 12px rgba(255, 154, 107, 0.7); will-change: transform;
        }
        .cursor-ring-div {
          position: fixed; top: 0; left: 0; width: 64px; height: 64px; border-radius: 50%;
          border: 1.5px solid rgba(255, 154, 107, 0.5);
          background: radial-gradient(circle at 50% 50%, rgba(255, 154, 107, 0.08), transparent 70%);
          mix-blend-mode: screen; pointer-events: none; z-index: 59; will-change: transform;
        }
        @media (hover: none) {
          .cursor-dot-div, .cursor-ring-div { display: none; }
        }

        .grain-div {
          position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0.06;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }

        .glass-container {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02));
          backdrop-filter: blur(24px) saturate(140%);
          -webkit-backdrop-filter: blur(24px) saturate(140%);
          border: 1px solid rgba(255, 255, 255, 0.10);
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.08) inset,
            0 40px 80px -20px rgba(0, 0, 0, 0.7),
            0 0 0 1px rgba(255, 255, 255, 0.02);
        }

        .field-box {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          transition: all .25s ease;
        }
        .field-box:focus-within {
          border-color: rgba(255, 122, 60, 0.55);
          background: rgba(255, 122, 60, 0.04);
          box-shadow: 0 0 0 4px rgba(255, 122, 60, 0.08);
        }

        .pulse-dot-element {
          width: 8px; height: 8px; border-radius: 50%; background: #19d4a8;
          animation: pulseDot 2s infinite;
        }

        .marquee-container {
          animation: marquee 18s linear infinite;
        }

        .modal-draw-check {
          stroke-dasharray: 48; stroke-dashoffset: 48;
          animation: strokeCheck 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards 0.2s;
        }

        .animated-shake {
          animation: shake 0.4s ease-in-out;
        }

        .animate-scale-up {
          animation: scaleUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in {
          animation: fadeIn 0.8s ease forwards;
        }
      `}</style>

      {/* Fluid glowing backgrounds */}
      <div className="fluid-bg">
        <div className="gloss-circle g1"></div>
        <div className="gloss-circle g2"></div>
        <div className="gloss-circle g3"></div>
        <div ref={glowRef} className="cursor-glow-div"></div>
      </div>
      <div className="grain-div"></div>

      {/* Custom follower cursor elements */}
      <div ref={dotRef} className="cursor-dot-div"></div>
      <div ref={ringRef} className="cursor-ring-div"></div>

      {/* Top Header Panel */}
      <header className="relative z-10 w-full px-6 sm:px-10 py-6 flex items-center justify-between text-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#ff7a3c] to-[#7c5cff] shadow-[0_6px_20px_-6px_rgba(255,122,60,0.5)]">
            <Shield className="w-4.5 h-4.5 text-[#1a0a08]" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="font-semibold tracking-tight text-[#f4f1ea]">AXIONIX</div>
            <div className="text-[11px] text-[#8b8a93]">Guest Wi-Fi · Node 04A</div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-5 text-[#8b8a93]">
          <div className="flex items-center gap-2">
            <span className="pulse-dot-element"></span>
            <span className="text-xs">Connection secured</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex gap-[2px] items-end h-3.5">
              <span className="w-[3px] h-[5px] bg-[#19d4a8] rounded-[1px] opacity-90"></span>
              <span className="w-[3px] h-[8px] bg-[#19d4a8] rounded-[1px] opacity-90"></span>
              <span className="w-[3px] h-[11px] bg-[#19d4a8] rounded-[1px] opacity-90"></span>
              <span className="w-[3px] h-[14px] bg-[#19d4a8]/30 rounded-[1px]"></span>
            </div>
            <span className="text-xs">4 bars · 86 Mbps</span>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="relative z-10 px-6 sm:px-10 pb-16 pt-4 sm:pt-8">
        <div className="max-w-[460px] mx-auto opacity-0 animate-fade-in [animation-fill-mode:forwards]" style={{ animationDuration: '0.8s' }}>
          
          {/* Eyebrow */}
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#8b8a93] mb-5 font-semibold">
            <span className="w-6 h-px bg-[#8b8a93]/40"></span>
            <span>Captive Portal</span>
          </div>

          {/* Headline with elegant Instrument Serif font italic pairing */}
          <h1 className="text-[2.6rem] sm:text-[3.1rem] leading-[1.02] font-light tracking-tight mb-3 text-white">
            You're <span className="font-serif italic font-normal text-[#ff9a6b]">almost</span> online.
          </h1>
          <p className="text-[#8b8a93] text-[14px] sm:text-[15px] leading-relaxed mb-8 max-w-[400px] font-normal">
            Verify your identity to unlock full-speed internet access on this network. Takes less than a minute.
          </p>

          {/* Form Card */}
          <section className="glass-container rounded-3xl p-7 sm:p-8">
            
            {/* One-tap consent top hero */}
            <button 
              id="oneTap" 
              onClick={handleOneTap}
              className="w-full group relative overflow-hidden rounded-2xl mb-6 transition-all duration-200 active:scale-[0.99] border border-white/12 text-left"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
                boxShadow: '0 1px 0 rgba(255,255,255,0.08) inset, 0 20px 40px -20px rgba(0,0,0,0.6)'
              }}
            >
              <div className="px-5 sm:px-6 py-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-white/5 border border-white/12 group-hover:bg-white/10 transition-colors">
                    <Check className="w-4 h-4 text-[#f4f1ea]" strokeWidth={3} />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[15px] font-semibold text-white tracking-tight">Continue with one tap</span>
                    <span className="block text-xs text-[#8b8a93] font-medium">Auto-fills from device · No password</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f4f1ea] flex-shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <span>Allow</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                </div>
              </div>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-6 text-xs text-[#8b8a93] font-medium">
              <span className="flex-1 h-px bg-white/10"></span>
              <span>or enter details manually</span>
              <span className="flex-1 h-px bg-white/10"></span>
            </div>

            {/* Error alerts */}
            {errorMessage && (
              <div className="animated-shake bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4.5 mb-6 text-xs leading-relaxed text-rose-200">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4.5 h-4.5 text-rose-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1.5 flex-1">
                    <p className="font-bold text-rose-100">Handshake Failed</p>
                    <p className="font-medium text-rose-200/80 leading-relaxed">{errorMessage}</p>
                    <button 
                      type="button" 
                      onClick={handleRetrySubmit}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 rounded-lg font-semibold transition-colors cursor-pointer"
                    >
                      <span>Retry Handshake</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Main Interactive Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-[#8b8a93] mb-2 ml-1">Full name</label>
                <div className="field-box rounded-xl px-4 py-3.5 flex items-center gap-3">
                  <User className="w-4.5 h-4.5 text-[#8b8a93] flex-shrink-0" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Mira Okafor"
                    className="bg-transparent outline-none w-full text-white placeholder-[#5a5963] text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Phone Number with Country Dropdown Menu */}
              <div>
                <label className="block text-xs font-semibold text-[#8b8a93] mb-2 ml-1">Phone number</label>
                <div className="field-box rounded-xl px-4 py-3 flex items-center gap-3 relative">
                  
                  {/* Country Selector Dropdown */}
                  <div className="relative h-full flex items-center" ref={countryDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                      className="flex items-center gap-1.5 pr-3 border-r border-white/10 flex-shrink-0 select-none text-left hover:opacity-80 transition-opacity cursor-pointer h-full outline-none py-1"
                    >
                      <span className="text-base leading-none">{selectedCountry.flag}</span>
                      <span className="text-sm font-semibold text-[#f4f1ea]">{selectedCountry.dialCode}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-[#8b8a93] transition-transform duration-200 ${isCountryDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Glassmorphic Dropdown List */}
                    {isCountryDropdownOpen && (
                      <div 
                        className="absolute left-0 top-full mt-2 w-72 bg-[#0c0c0e]/95 border border-white/12 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-scale-up"
                        style={{
                          boxShadow: '0 20px 45px -10px rgba(0,0,0,0.8)'
                        }}
                      >
                        {/* Search Input inside Dropdown */}
                        <div className="p-3 border-b border-white/8 flex items-center gap-2 bg-white/[0.02]">
                          <Search className="w-3.5 h-3.5 text-[#8b8a93] flex-shrink-0" />
                          <input
                            type="text"
                            placeholder="Search countries or codes..."
                            value={countrySearchQuery}
                            onChange={(e) => setCountrySearchQuery(e.target.value)}
                            className="bg-transparent text-xs text-white placeholder-[#5a5963] font-semibold outline-none w-full"
                            onClick={(e) => e.stopPropagation()}
                          />
                          {countrySearchQuery && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCountrySearchQuery('');
                              }}
                              className="text-slate-500 hover:text-white"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {/* Country List Options */}
                        <div className="max-h-60 overflow-y-auto py-1 scrollbar-thin">
                          {filteredCountries.length === 0 ? (
                            <div className="px-4 py-3 text-xs text-[#8b8a93] text-center font-medium">
                              No countries found
                            </div>
                          ) : (
                            filteredCountries.map((c) => {
                              const isSelected = c.code === selectedCountry.code;
                              return (
                                <button
                                  key={c.code}
                                  type="button"
                                  onClick={() => selectCountryAndFormat(c)}
                                  className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-xs transition-colors hover:bg-white/5 cursor-pointer ${
                                    isSelected ? 'bg-white/[0.04] text-white font-semibold' : 'text-[#8b8a93]'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="text-base flex-shrink-0">{c.flag}</span>
                                    <span className="truncate text-[#f4f1ea] font-semibold">{c.name}</span>
                                  </div>
                                  <span className="text-[11px] text-[#ff9a6b] font-mono font-bold flex-shrink-0">{c.dialCode}</span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <input 
                    type="tel" 
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder={selectedCountry.placeholder}
                    className="bg-transparent outline-none w-full text-white placeholder-[#5a5963] text-sm font-semibold py-1"
                    required
                  />
                  <button 
                    type="button" 
                    onClick={handleSendOtp}
                    disabled={!isOtpBtnEnabled}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-white/5 cursor-pointer disabled:cursor-not-allowed select-none text-[#f4f1ea]"
                  >
                    {otpSent ? 'Resend' : 'Send OTP'}
                  </button>
                </div>
                {otpSent && (
                  <p className="text-xs mt-2.5 ml-1 text-[#c7cad6] font-medium flex items-center gap-1.5 animate-pulse">
                    <Clock className="w-3.5 h-3.5 text-[#ff9a6b]" />
                    <span>SMS sent · Enter the 6-digit code we just texted you.</span>
                  </p>
                )}
              </div>

              {/* Verification Code field, revealed beautifully */}
              {otpSent && (
                <div className="animate-scale-up">
                  <label className="block text-xs font-semibold text-[#8b8a93] mb-2 ml-1">Verification code</label>
                  <div className="field-box rounded-xl px-4 py-3.5 flex items-center gap-3">
                    <Lock className="w-4.5 h-4.5 text-[#8b8a93] flex-shrink-0" />
                    <input 
                      id="otpInput"
                      type="text" 
                      value={otp}
                      onChange={handleOtpChange}
                      placeholder="••••••"
                      maxLength={6}
                      className="bg-transparent outline-none w-full text-white placeholder-[#5a5963] text-sm font-mono tracking-[0.4em]"
                      required
                    />
                    {countdown > 0 && (
                      <span className="text-xs text-[#8b8a93] font-mono tabular-nums whitespace-nowrap bg-white/5 px-2 py-1 rounded border border-white/5">
                        0:{countdown.toString().padStart(2, '0')}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* One-tap consent toggle switch panel */}
              <div className="pt-2">
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  
                  {/* Custom animated toggle switch wrapper */}
                  <button
                    type="button"
                    onClick={() => setConsentOn(!consentOn)}
                    className={`w-11.5 h-6.5 rounded-full border relative flex-shrink-0 transition-all duration-300 outline-none cursor-pointer focus:ring-1 focus:ring-[#ff9a6b]/40 ${
                      consentOn 
                        ? 'bg-gradient-to-r from-[#ff7a3c] to-[#ff4d8d] border-[#ff7a3c]/40 shadow-[0_0_12px_rgba(255,122,60,0.5)]' 
                        : 'bg-white/8 border-white/12'
                    }`}
                  >
                    <div 
                      className={`w-5 h-5 rounded-full absolute top-[2px] transition-all duration-300 shadow-md ${
                        consentOn 
                          ? 'left-[20px] bg-white' 
                          : 'left-[2px] bg-[#c9c7cf]'
                      }`}
                    />
                  </button>

                  <div className="text-left select-none">
                    <span className="block text-xs sm:text-sm font-semibold text-white">One-tap consent</span>
                    <span className="block text-[12px] sm:text-[13px] text-[#8b8a93] leading-relaxed mt-0.5 font-medium">
                      Let AXIONIX verify this device and grant seamless access on every future visit without re-entering details.
                    </span>
                  </div>
                </div>
              </div>

              {/* Submit Capsule solid connect button */}
              <button 
                type="submit"
                disabled={!isFormValid || isConnecting}
                className="w-full relative overflow-hidden rounded-xl py-4 font-semibold text-[15px] flex items-center justify-center gap-2 mt-4 select-none cursor-pointer text-white transition-all duration-200 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:active:scale-100 disabled:shadow-none"
                style={{
                  background: isFormValid && !isConnecting ? 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))' : undefined,
                  backgroundColor: !isFormValid ? 'rgba(255,255,255,0.04)' : undefined,
                  border: '1px solid rgba(255,255,255,0.12)',
                  boxShadow: isFormValid && !isConnecting ? '0 1px 0 rgba(255,255,255,0.08) inset, 0 20px 40px -20px rgba(0,0,0,0.6)' : 'none'
                }}
              >
                {isConnecting ? (
                  <div className="flex items-center gap-2.5">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>{connectStatus === 'authenticating' ? 'Authenticating...' : 'Connected · Redirecting...'}</span>
                  </div>
                ) : (
                  <>
                    <span>Connect to internet</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                  </>
                )}
              </button>

              {/* Bottom agreement link lines */}
              <p className="text-center text-xs text-[#8b8a93] pt-2 font-medium">
                By connecting you agree to our{' '}
                <button 
                  type="button"
                  onClick={() => setActiveLinkModal('terms')}
                  className="text-[#ff9a6b] underline underline-offset-[3px] hover:text-[#ff9a6b]/90 font-semibold cursor-pointer"
                >
                  Acceptable Use Policy
                </button>.
              </p>

            </form>
          </section>

          {/* Legal notice acknowledgement block */}
          <section className="mt-5 glass-container rounded-2xl p-5 text-[12.5px] leading-relaxed text-[#8b8a93]">
            <div className="flex items-center gap-2 mb-3 text-[#f4f1ea]">
              <Shield className="w-3.5 h-3.5 text-[#ff9a6b] flex-shrink-0" />
              <span className="font-semibold tracking-wide uppercase text-[10.5px]">Acknowledgment</span>
            </div>
            <p className="font-medium text-[12.5px] leading-relaxed">
              This network is provided by <span className="text-[#f4f1ea] font-semibold">AXIONIX Ltd.</span> for guest use only. By authenticating, you acknowledge that your browsing activity, device identifiers (MAC, hostname), and assigned IP address may be logged for up to <span className="text-[#f4f1ea] font-semibold">90 days</span> for security, analytics, and compliance with the{' '}
              <button 
                type="button" 
                onClick={() => setActiveLinkModal('privacy')}
                className="text-[#ff9a6b] underline underline-offset-[3px] hover:text-[#ff9a6b]/90 font-semibold cursor-pointer"
              >
                NDPA 2023
              </button>.
            </p>
            <p className="mt-3 font-medium text-[12.5px] leading-relaxed">
              Unauthorized access or attempts to bypass this portal are prohibited and may be prosecuted under the Cybercrimes Act. Bandwidth is shaped to <span className="text-[#f4f1ea] font-semibold">86 Mbps</span> per device; fair-use applies. Questions?{' '}
              <button 
                type="button" 
                onClick={() => setActiveLinkModal('acknowledgment')}
                className="text-[#ff9a6b] underline underline-offset-[3px] hover:text-[#ff9a6b]/90 font-semibold cursor-pointer"
              >
                privacy@axionix.net
              </button>.
            </p>
          </section>

          {/* Infinite sliding stats footer marquee */}
          <div className="mt-8 overflow-hidden border-t border-white/5 pt-4 -mx-6 px-6">
            <div className="flex items-center gap-8 text-[11px] text-[#8b8a93] whitespace-nowrap overflow-hidden">
              <div className="marquee-container flex gap-8 select-none font-semibold uppercase tracking-wider">
                <span>● 12,408 guests connected today</span>
                <span>● Avg. handshake 1.2s</span>
                <span>● All traffic encrypted via WPA3</span>
                <span>● IPv6 enabled</span>
                <span>● 12,408 guests connected today</span>
                <span>● Avg. handshake 1.2s</span>
                <span>● All traffic encrypted via WPA3</span>
                <span>● IPv6 enabled</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 text-center text-xs text-[#8b8a93] pb-10 font-bold tracking-wider">
        Powered by AXIONIX / FreeSaleWiFi. All rights reserved.
      </footer>

      {/* Connected Success Modal Popup */}
      {showConnectedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-md transition-all">
          <div className="glass-container rounded-3xl p-8 sm:p-10 max-w-[380px] w-full text-center relative animate-scale-up">
            
            {/* Draw check circle animation */}
            <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-5 bg-emerald-500/10 border border-emerald-500/25">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#19d4a8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path className="modal-draw-check" d="M5 12 l5 5 L20 7" />
              </svg>
            </div>

            <h2 className="text-[1.66rem] font-light tracking-tight mb-2 text-[#f4f1ea]">
              You're <span className="font-serif italic font-normal text-[#19d4a8]">connected</span>
            </h2>
            <p className="text-[#8b8a93] text-[14px] leading-relaxed mb-6 font-medium">
              Enjoy your network. You can now browse at full speed.
            </p>

            <button 
              onClick={() => {
                setShowConnectedModal(false);
                setName('');
                setPhone('');
                setOtp('');
                setOtpSent(false);
                setConsentOn(false);
              }}
              className="w-full rounded-xl py-3.5 text-[14px] font-semibold transition-all hover:bg-white/10 text-[#f4f1ea] select-none cursor-pointer"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))',
                border: '1px solid rgba(255, 255, 255, 0.12)'
              }}
            >
              Start browsing
            </button>
          </div>
        </div>
      )}

      {/* Modal overlay for Legal links */}
      {activeLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-md transition-all">
          <div className="w-full max-w-md bg-[#0d0d0f] border border-white/12 rounded-3xl p-6 shadow-2xl relative animate-scale-up">
            <div className="flex justify-between items-center border-b border-white/8 pb-3 mb-4">
              <h3 className="font-semibold text-[#f4f1ea] text-sm uppercase tracking-wider select-none">
                {activeLinkModal === 'terms' ? 'Acceptable Use Policy' : activeLinkModal === 'privacy' ? 'NDPA 2023 Compliance' : 'Privacy & Licensing'}
              </h3>
              <button 
                onClick={() => setActiveLinkModal(null)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b8a93] hover:text-[#f4f1ea] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-96 text-xs text-[#8b8a93] space-y-3.5 leading-relaxed pr-1 font-medium select-none">
              {activeLinkModal === 'terms' ? (
                <>
                  <p className="font-semibold text-[#f4f1ea] text-sm">1. Prohibited Activities</p>
                  <p>You agree not to use the guest WiFi network to access malicious, illegal, or bandwidth-intensive torrent sites. Throttling is applied automatically to maintain high speeds for all retail guests.</p>
                  <p className="font-semibold text-[#f4f1ea] text-sm">2. Term of License</p>
                  <p>The network connection is provided on an as-is, temporary basis. We reserve the right to revoke connection privileges if automated scripting or malicious network behavior is detected on this MAC address.</p>
                </>
              ) : activeLinkModal === 'privacy' ? (
                <>
                  <p className="font-semibold text-[#f4f1ea] text-sm">Nigeria Data Protection Act (NDPA) 2023</p>
                  <p>This portal is fully compliant with the provisions of the NDPA 2023. By connecting, you acknowledge that only necessary device identifiers (MAC address, local IP, and registered guest name) are temporarily logged.</p>
                  <p className="font-semibold text-[#f4f1ea] text-sm">Data Purging Schedule</p>
                  <p>All transient database logs generated during your network session are completely and permanently purged after 90 days from our local edge gateway.</p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-[#f4f1ea] text-sm">Data Controller</p>
                  <p>AXIONIX Ltd. serves as the primary data controller for Node 04A. We protect your privacy and encrypt all gateway transactions using modern WPA3 standards.</p>
                  <p className="font-semibold text-[#f4f1ea] text-sm">Queries and Access Requests</p>
                  <p>For any personal data inquiries or explicit erasure requests, please contact our data compliance officer at <span className="text-[#ff9a6b] font-bold">privacy@axionix.net</span>.</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Discreet ESP32 Microcontroller Code Exporter Panel */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 font-sans">
        {showExporter && (
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 text-slate-200 shadow-2xl w-80 mb-2 text-left animate-scale-up select-none">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
              <h4 className="text-xs font-black text-[#ff9a6b] uppercase tracking-wider">ESP32 Dark Exporter Panel</h4>
              <button 
                onClick={() => setShowExporter(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed font-semibold">
              Compile and package this exact dark glass visual design layout and OTP flows into a compressed flat index.html under 50KB to flash onto ESP32 microcontroller boards.
            </p>

            {/* Error simulation scenarios */}
            <div className="space-y-2 mb-4 bg-slate-900 p-2.5 rounded-xl border border-slate-850">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Simulate Error Scenarios</label>
              <div className="grid grid-cols-3 gap-1">
                <button 
                  onClick={() => {
                    setSimulationMode('normal');
                    setErrorMessage('');
                  }}
                  className={`text-[9px] py-1 px-1.5 rounded font-bold transition-all cursor-pointer ${
                    simulationMode === 'normal' ? 'bg-[#19d4a8]/20 text-[#19d4a8]' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  Success
                </button>
                <button 
                  onClick={() => {
                    setSimulationMode('error_network');
                    setErrorMessage('');
                  }}
                  className={`text-[9px] py-1 px-1.5 rounded font-bold transition-all cursor-pointer ${
                    simulationMode === 'error_network' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  Net Error
                </button>
                <button 
                  onClick={() => {
                    setSimulationMode('error_backend');
                    setErrorMessage('');
                  }}
                  className={`text-[9px] py-1 px-1.5 rounded font-bold transition-all cursor-pointer ${
                    simulationMode === 'error_backend' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  Offline
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold">
              <button 
                onClick={handleCopyCode}
                className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 py-2.5 rounded-xl border border-slate-800 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy HTML'}
              </button>
              <button 
                onClick={handleDownloadFile}
                className="flex items-center justify-center gap-1.5 bg-[#ff9a6b] hover:bg-[#ff8800] text-black py-2.5 rounded-xl transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
        )}

        <button 
          onClick={() => setShowExporter(!showExporter)}
          className="flex items-center gap-2 bg-slate-950/95 text-white hover:bg-slate-900 border border-slate-800 hover:border-slate-700 px-4 py-2.5 rounded-full shadow-2xl transition-all font-bold text-xs cursor-pointer select-none"
        >
          <FileText className="w-4 h-4 text-[#ff9a6b]" />
          <span>ESP32 Developer Exporter</span>
        </button>
      </div>

    </div>
  );
}
