export interface PortalConfig {
  storeName: string;
  logoText: string;
  welcomeHeadline: string;
  welcomeSubtitle: string;
  primaryColor: string;
  successColor: string;
  bgGradientStart: string;
  bgGradientEnd: string;
  redirectUrl: string;
  sessionMinutes: number;
  benefits: string[];
  termsText: string;
  privacyText: string;
}

export function generateCaptivePortalHtml(config: PortalConfig, simulationMode: 'normal' | 'error_network' | 'error_backend' = 'normal'): string {
  // Keep it fully clean, lightweight, and compact under 50KB to flash onto ESP32 chips
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>AXIONIX Wi-Fi · Captive Portal</title>
<style>
  :root {
    --bg: #000000;
    --ink: #f4f1ea;
    --muted: #8b8a93;
    --line: rgba(255,255,255,0.08);
    --accent: #ff9a6b;
    --success: #19d4a8;
    --error: #ef4444;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
  html, body { background: var(--bg); color: var(--ink); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; min-height: 100vh; overflow-x: hidden; position: relative; }
  
  /* Background Waves & Grain */
  .fluid { position: fixed; inset: 0; overflow: hidden; z-index: 0; background: #000000; pointer-events: none; }
  .gloss { position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.22; mix-blend-mode: screen; will-change: transform; }
  .g1 { width: 600px; height: 600px; left: -100px; top: -100px; background: radial-gradient(circle, rgba(180,185,205,0.8), transparent 70%); animation: drift 24s ease-in-out infinite; }
  .g2 { width: 700px; height: 700px; right: -150px; top: -100px; background: radial-gradient(circle, rgba(120,125,145,0.75), transparent 70%); animation: drift 30s ease-in-out infinite reverse; }
  .g3 { width: 550px; height: 550px; left: 30%; bottom: -150px; background: radial-gradient(circle, rgba(200,205,225,0.6), transparent 70%); animation: drift 28s ease-in-out infinite; }
  @keyframes drift { 0%, 100% { transform: translate(0,0); } 50% { transform: translate(30px, 20px); } }
  
  .grain { position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0.06; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }

  /* Layout elements */
  header { position: relative; z-index: 10; width: 100%; max-width: 460px; margin: 0 auto; padding: 24px 16px 12px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; }
  .brand { display: flex; align-items: center; gap: 10px; }
  .logo { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #ff7a3c, #7c5cff); box-shadow: 0 4px 12px rgba(255,122,60,0.4); font-weight: bold; color: #1a0a08; }
  .pulse-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--success); box-shadow: 0 0 0 0 rgba(25,212,168,0.5); animation: pulse 2s infinite; }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(25,212,168,0.5); } 70% { box-shadow: 0 0 0 8px rgba(25,212,168,0); } 100% { box-shadow: 0 0 0 0 rgba(25,212,168,0); } }

  main { position: relative; z-index: 10; max-width: 460px; margin: 0 auto; padding: 16px 16px 60px; }
  .title { font-size: 38px; font-weight: 300; tracking-tight: -0.02em; margin-bottom: 8px; color: #fff; }
  .title em { font-family: Georgia, serif; font-style: italic; color: var(--accent); }
  .subtitle { color: var(--muted); font-size: 14.5px; line-height: 1.5; margin-bottom: 24px; }

  /* Glassmorphic card */
  .card { background: linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02)); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.6); }

  /* One-tap panel */
  .one-tap { width: 100%; text-align: left; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 16px; margin-bottom: 20px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; transition: background .2s; }
  .one-tap:hover { background: rgba(255,255,255,0.08); }
  .one-tap-left { display: flex; align-items: center; gap: 12px; }
  .check-icon { width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; }
  .check-icon svg { width: 16px; height: 16px; stroke: var(--ink); stroke-width: 3; fill: none; }
  .one-tap-text h4 { font-size: 14.5px; font-weight: 600; color: #fff; margin-bottom: 2px; }
  .one-tap-text p { font-size: 11px; color: var(--muted); }
  .one-tap-allow { font-size: 12px; font-weight: 600; color: var(--ink); display: flex; align-items: center; gap: 4px; }

  .divider { display: flex; align-items: center; gap: 12px; font-size: 11.5px; color: var(--muted); margin-bottom: 20px; }
  .divider span:not(:empty) { padding: 0 4px; }
  .divider::before, .divider::after { content: ""; flex: 1; h-px: 1px; height: 1px; background: rgba(255,255,255,0.08); }

  /* Form controls */
  .group { margin-bottom: 16px; }
  .group label { display: block; font-size: 11.5px; font-weight: 500; color: var(--muted); margin-bottom: 8px; padding-left: 4px; }
  .field { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 12px 14px; display: flex; align-items: center; gap: 10px; }
  .field:focus-within { border-color: rgba(255,122,60,0.5); background: rgba(255,122,60,0.04); }
  .field input { background: transparent; border: none; outline: none; width: 100%; color: var(--ink); font-size: 14px; font-weight: 600; }
  .field input::placeholder { color: #5a5963; }
  
  .flag-box { display: flex; align-items: center; gap: 6px; padding-right: 10px; border-right: 1px solid rgba(255,255,255,0.1); font-weight: 600; font-size: 14px; }
  .otp-btn { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: var(--ink); font-size: 11px; font-weight: 600; padding: 6px 12px; cursor: pointer; white-space: nowrap; }
  .otp-btn:hover:not(:disabled) { background: rgba(255,255,255,0.08); }
  .otp-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  /* Switch */
  .switch-box { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; padding: 14px; display: flex; align-items: flex-start; gap: 12px; margin-top: 20px; }
  .switch { width: 44px; height: 24px; border-radius: 99px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); position: relative; cursor: pointer; flex-shrink: 0; transition: all .3s; }
  .switch::after { content: ""; position: absolute; top: 1px; left: 1px; width: 20px; height: 20px; border-radius: 50%; background: #c9c7cf; transition: all .3s cubic-bezier(.4,1.4,.5,1); }
  .switch.active { background: linear-gradient(90deg, #ff7a3c, #ff4d8d); border-color: rgba(255,122,60,0.4); }
  .switch.active::after { left: 21px; background: #fff; box-shadow: 0 0 10px rgba(255,122,60,0.5); }
  .switch-text h5 { font-size: 13.5px; font-weight: 600; color: #fff; margin-bottom: 2px; }
  .switch-text p { font-size: 11.5px; color: var(--muted); line-height: 1.45; }

  /* Buttons */
  .connect-btn { width: 100%; border-radius: 12px; padding: 15px; font-size: 14.5px; font-weight: 600; color: var(--ink); border: 1px solid rgba(255,255,255,0.12); cursor: pointer; transition: all .2s; background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03)); box-shadow: 0 1px 0 rgba(255,255,255,0.08) inset, 0 10px 20px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 20px; }
  .connect-btn:hover:not(:disabled) { transform: translateY(-1px); background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.2); }
  .connect-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  /* Legal ack box */
  .ack-box { background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01)); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 16px; margin-top: 20px; font-size: 12.5px; line-height: 1.6; color: var(--muted); }
  .ack-title { display: flex; align-items: center; gap: 8px; font-size: 10.5px; font-weight: 600; tracking-wider: 0.05em; color: var(--ink); text-transform: uppercase; margin-bottom: 10px; }
  .ack-link { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; background: transparent; border: none; font-size: inherit; }

  /* Ticker */
  .ticker-wrap { border-top: 1px solid rgba(255,255,255,0.05); padding-top: 16px; margin-top: 32px; overflow: hidden; }
  .ticker { display: flex; gap: 32px; font-size: 11px; color: var(--muted); white-space: nowrap; animation: marquee 18s linear infinite; }
  @keyframes marquee { 0% { transform: translate3d(0,0,0); } 100% { transform: translate3d(-50%,0,0); } }

  /* Error state */
  .error-card { display: none; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 12px; padding: 14px; margin-bottom: 16px; color: #fecaca; font-size: 12.5px; line-height: 1.5; align-items: flex-start; gap: 10px; animation: shake 0.4s ease-in-out; }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }

  /* Overlay Modals */
  .overlay { position: fixed; inset: 0; z-index: 100; background: rgba(0,0,0,0.7); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; transition: opacity .3s; padding: 20px; }
  .overlay.active { opacity: 1; pointer-events: auto; }
  .overlay-card { background: #0d0d0f; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 24px; max-width: 400px; w-full: 100%; width: 100%; text-align: center; transform: scale(0.96); transition: transform .3s cubic-bezier(.16,1,.3,1); }
  .overlay.active .overlay-card { transform: scale(1); }
  .check-circle { width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(25,212,168,0.1); border: 1px solid rgba(25,212,168,0.25); margin: 0 auto 16px; color: var(--success); }
  .overlay-title { font-size: 24px; font-weight: 300; margin-bottom: 8px; color: #fff; }
  .overlay-title em { font-family: Georgia, serif; font-style: italic; color: var(--success); }
  .overlay-desc { font-size: 14px; color: var(--muted); line-height: 1.5; margin-bottom: 24px; }
  .close-btn { width: 100%; background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03)); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 12px; color: var(--ink); font-weight: 600; cursor: pointer; }
</style>
</head>
<body>

<div class="fluid">
  <div class="gloss g1"></div>
  <div class="gloss g2"></div>
  <div class="gloss g3"></div>
</div>
<div class="grain"></div>

<!-- Header -->
<header>
  <div class="brand">
    <div class="logo">AX</div>
    <div style="line-height: 1.2">
      <strong style="display: block; font-weight: 600; color: #fff;">AXIONIX</strong>
      <span style="font-size: 10.5px; color: var(--muted);">Guest Wi-Fi · Node 04A</span>
    </div>
  </div>
  <div style="display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 12px;">
    <span class="pulse-dot"></span>
    <span>Secured Connection</span>
  </div>
</header>

<main>
  <!-- Welcome -->
  <h1 class="title">You're <em>almost</em> online.</h1>
  <p class="subtitle">Verify your identity to unlock full-speed internet access on this network. Takes less than a minute.</p>

  <!-- Error Display -->
  <div class="error-card" id="error-card">
    <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" style="flex-shrink: 0; margin-top: 2px;"><path d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
    <div style="flex-grow: 1" id="error-msg">Connection Error</div>
  </div>

  <!-- Glass Card -->
  <section class="card">
    <!-- One-Tap Hero -->
    <button class="one-tap" id="one-tap-btn" onclick="triggerOneTap()">
      <div class="one-tap-left">
        <div class="check-icon">
          <svg viewBox="0 0 24 24"><path d="M5 12 l5 5 L20 7" /></svg>
        </div>
        <div class="one-tap-text">
          <h4>Continue with one tap</h4>
          <p>Auto-fills from device · No password</p>
        </div>
      </div>
      <div class="one-tap-allow">
        <span>Allow</span>
        <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24" style="margin-top: 1px;"><path d="M5 12 h14 M13 6 l6 6 -6 6"/></svg>
      </div>
    </button>

    <div class="divider">
      <span>or enter details manually</span>
    </div>

    <!-- Details Form -->
    <form id="captive-form" onsubmit="handleConnect(event)">
      <!-- Full Name -->
      <div class="group">
        <label>Full name</label>
        <div class="field">
          <svg width="18" height="18" fill="none" stroke="#8b8a93" stroke-width="2" viewBox="0 0 24 24" style="flex-shrink:0;"><circle cx="12" cy="8" r="4"/><path d="M4 21 c0-4 4-6 8-6 s8 2 8 6"/></svg>
          <input type="text" id="cust-name" placeholder="e.g. Mira Okafor" required oninput="validate()" />
        </div>
      </div>

      <!-- Phone -->
      <div class="group">
        <label>Phone number</label>
        <div class="field">
          <div class="flag-box">
            <span>🇳🇬</span>
            <span>+234</span>
          </div>
          <input type="tel" id="cust-phone" placeholder="802 555 0148" required oninput="handlePhoneInput(event)" />
          <button type="button" class="otp-btn" id="otp-send-btn" disabled onclick="sendOtpCode()">Send OTP</button>
        </div>
        <p id="otp-hint" style="display:none; font-size: 11.5px; color: #c7cad6; margin-top: 8px; padding-left: 4px;">SMS sent · Enter the 6-digit code we just texted you.</p>
      </div>

      <!-- Verification Code (Hidden initially) -->
      <div class="group" id="otp-group" style="display: none;">
        <label>Verification code</label>
        <div class="field">
          <svg width="18" height="18" fill="none" stroke="#8b8a93" stroke-width="2" viewBox="0 0 24 24" style="flex-shrink:0;"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 5 V3 M16 5 V3 M4 10 h16"/></svg>
          <input type="text" id="cust-otp" placeholder="••••••" maxlength="6" style="letter-spacing: 0.4em; font-family: monospace;" oninput="validate()" />
          <span id="countdown-timer" style="font-size: 11.5px; color: var(--muted); font-family: monospace;"></span>
        </div>
      </div>

      <!-- Consent Toggle -->
      <div class="switch-box">
        <div class="switch" id="consent-switch" onclick="toggleSwitch()"></div>
        <div class="switch-text">
          <h5>One-tap consent</h5>
          <p>Let AXIONIX verify this device and grant seamless access on every future visit without re-entering details.</p>
        </div>
      </div>

      <!-- Connect Button -->
      <button type="submit" class="connect-btn" id="submit-btn" disabled>
        <span id="btn-text">Connect to internet</span>
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path d="M5 12 h14 M13 6 l6 6 -6 6"/></svg>
      </button>

      <p style="text-align: center; font-size: 12px; color: var(--muted); margin-top: 16px;">
        By connecting you agree to our <button type="button" class="ack-link" onclick="openTextModal('terms')">Acceptable Use Policy</button>.
      </p>
    </form>
  </section>

  <!-- Acknowledgment legal notice card -->
  <section class="ack-box">
    <div class="ack-title">
      <svg width="14" height="14" fill="none" stroke="#ff9a6b" stroke-width="2.5" viewBox="0 0 24 24" style="flex-shrink: 0;"><circle cx="12" cy="12" r="10"/><path d="M12 8 v4 M12 16 h.01"/></svg>
      <span>Acknowledgment</span>
    </div>
    <p>This network is provided by <strong style="color:var(--ink)">AXIONIX Ltd.</strong> for guest use only. By authenticating, you acknowledge that your browsing activity, MAC address, and IP credentials may be logged for up to 90 days for compliance with the <button class="ack-link" onclick="openTextModal('privacy')">NDPA 2023</button>.</p>
  </section>

  <!-- Footer Stats Sliding Ticker -->
  <div class="ticker-wrap">
    <div class="ticker">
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
</main>

<!-- Success Connected Modal -->
<div class="overlay" id="connected-modal">
  <div class="overlay-card">
    <div class="check-circle">
      <svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="3.5" viewBox="0 0 24 24"><path d="M5 12 l5 5 L20 7" /></svg>
    </div>
    <h2 class="overlay-title">You're <em>connected</em></h2>
    <p class="overlay-desc">Enjoy your network. You can now browse at full speed.</p>
    <button class="close-btn" onclick="closeOverlay('connected-modal')">Start browsing</button>
  </div>
</div>

<!-- Legal Text Overlay -->
<div class="overlay" id="text-modal">
  <div class="overlay-card" style="text-align: left;">
    <h2 class="overlay-title" id="modal-title-text" style="font-size: 18px; margin-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px;">Policy</h2>
    <p class="overlay-desc" id="modal-body-text" style="font-size: 12.5px; line-height: 1.6; margin-bottom: 24px; overflow-y: auto; max-height: 200px; padding-right: 4px;"></p>
    <button class="close-btn" onclick="closeOverlay('text-modal')">Close Policy</button>
  </div>
</div>

<script>
  let consentOn = false;
  let otpSent = false;
  let countdown = 0;
  let timerInt = null;

  const nameIn = document.getElementById('cust-name');
  const phoneIn = document.getElementById('cust-phone');
  const otpIn = document.getElementById('cust-otp');
  const otpBtn = document.getElementById('otp-send-btn');
  const consentSwitch = document.getElementById('consent-switch');
  const submitBtn = document.getElementById('submit-btn');
  const errorCard = document.getElementById('error-card');
  const errorMsg = document.getElementById('error-msg');

  function validate() {
    const isNameOk = nameIn.value.trim().length >= 2;
    const isPhoneOk = phoneIn.value.replace(/\\D/g, '').length >= 8;
    const isOtpOk = !otpSent || otpIn.value.replace(/\\D/g, '').length === 6;
    const isValid = isNameOk && isPhoneOk && isOtpOk && consentOn;
    
    submitBtn.disabled = !isValid;
    otpBtn.disabled = !(isPhoneOk && !otpSent);
  }

  function handlePhoneInput(e) {
    let v = e.target.value.replace(/\\D/g, '');
    if (v.length > 10) v = v.slice(0, 10);
    if (v.length > 3 && v.length <= 6) v = v.slice(0, 3) + ' ' + v.slice(3);
    else if (v.length > 6) v = v.slice(0, 3) + ' ' + v.slice(3, 6) + ' ' + v.slice(6);
    e.target.value = v;
    validate();
  }

  function toggleSwitch() {
    consentOn = !consentOn;
    consentSwitch.classList.toggle('active', consentOn);
    validate();
  }

  function sendOtpCode() {
    if (otpBtn.disabled) return;
    otpSent = true;
    document.getElementById('otp-group').style.display = 'block';
    document.getElementById('otp-hint').style.display = 'block';
    otpBtn.textContent = 'Resend';
    otpBtn.disabled = true;
    
    countdown = 30;
    const timerEl = document.getElementById('countdown-timer');
    timerEl.textContent = '0:30';
    
    clearInterval(timerInt);
    timerInt = setInterval(() => {
      countdown--;
      timerEl.textContent = '0:' + String(countdown).padStart(2, '0');
      if (countdown <= 0) {
        clearInterval(timerInt);
        timerEl.textContent = '';
        otpBtn.disabled = false;
      }
    }, 1000);
    
    setTimeout(() => otpIn.focus(), 100);
    validate();
  }

  function triggerOneTap() {
    nameIn.value = 'Mira Okafor';
    phoneIn.value = '802 555 0148';
    if (!consentOn) toggleSwitch();
    sendOtpCode();
  }

  function openOverlay(id) {
    document.getElementById(id).classList.add('active');
  }

  function closeOverlay(id) {
    document.getElementById(id).classList.remove('active');
  }

  function openTextModal(type) {
    const title = document.getElementById('modal-title-text');
    const body = document.getElementById('modal-body-text');
    if (type === 'terms') {
      title.textContent = 'Acceptable Use Policy';
      body.innerHTML = 'By registering on this node, AXIONIX grants you a temporary connection license for personal usage. Throttling is applied automatically to prevent malicious or excessive high-volume torrent downloads to protect store visitors.';
    } else {
      title.textContent = 'NDPA 2023 Compliance';
      body.innerHTML = 'This gateway is fully compliant with the Nigeria Data Protection Act (NDPA) 2023. AXIONIX encrypts all browser handshakes using modern WPA3 protocols and purges temporary session databases after 90 days.';
    }
    openOverlay('text-modal');
  }

  function handleConnect(e) {
    e.preventDefault();
    if (submitBtn.disabled) return;
    
    errorCard.style.display = 'none';
    submitBtn.disabled = true;
    const textEl = document.getElementById('btn-text');
    textEl.textContent = 'Authenticating...';
    
    let simulation = '${simulationMode}';
    
    setTimeout(() => {
      if (simulation === 'error_network') {
        errorMsg.textContent = 'Gateway Connection Timeout. AXIONIX failed to complete the 3-way handshake. Please check WiFi connection.';
        errorCard.style.display = 'flex';
        textEl.textContent = 'Connect to internet';
        submitBtn.disabled = false;
      } else if (simulation === 'error_backend') {
        errorMsg.textContent = 'Authentication Offline. AXIONIX cloud services are momentary offline. Please try again later.';
        errorCard.style.display = 'flex';
        textEl.textContent = 'Connect to internet';
        submitBtn.disabled = false;
      } else {
        textEl.textContent = 'Connected · Redirecting...';
        setTimeout(() => {
          openOverlay('connected-modal');
          textEl.textContent = 'Connect to internet';
          
          // Clear inputs on success
          nameIn.value = '';
          phoneIn.value = '';
          otpIn.value = '';
          if (consentOn) toggleSwitch();
          document.getElementById('otp-group').style.display = 'none';
          document.getElementById('otp-hint').style.display = 'none';
          otpSent = false;
          clearInterval(timerInt);
          document.getElementById('countdown-timer').textContent = '';
        }, 800);
      }
    }, 1500);
  }
</script>
</body>
</html>`;
}
