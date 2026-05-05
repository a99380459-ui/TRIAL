(function(){
'use strict';

/* ═══════════════════════════════════════════
   LOADING SCREEN
   ═══════════════════════════════════════════ */
const loader = document.getElementById('loader');
window.addEventListener('load', () => {
  setTimeout(() => {
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 600);
  }, 800);
});

/* ═══════════════════════════════════════════
   THEME TOGGLE
   ═══════════════════════════════════════════ */
const themeBtn = document.getElementById('theme-toggle');
const root = document.documentElement;
let currentTheme = localStorage.getItem('portfolio-theme') || 'dark';
applyTheme(currentTheme);

themeBtn.addEventListener('click', () => {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(currentTheme);
  localStorage.setItem('portfolio-theme', currentTheme);
});

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

/* ═══════════════════════════════════════════
   PARTICLE CANVAS (existing, preserved)
   ═══════════════════════════════════════════ */
const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: -1000, y: -1000 };
let W, H;

function resizeCanvas() {
  const hero = canvas.parentElement;
  W = canvas.width = hero.offsetWidth;
  H = canvas.height = hero.offsetHeight;
}

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.r = Math.random() * 1.8 + 0.5;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.alpha = Math.random() * 0.5 + 0.15;
    const colors = ['0,229,255','124,77,255','255,64,129','0,230,118'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    const dx = this.x - mouse.x, dy = this.y - mouse.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < 120) {
      const force = (120 - dist) / 120 * 0.8;
      this.x += (dx / dist) * force;
      this.y += (dy / dist) * force;
    }
    if (this.x < 0 || this.x > W) this.vx *= -1;
    if (this.y < 0 || this.y > H) this.vy *= -1;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
    ctx.fill();
  }
}

function initParticles() {
  const count = Math.min(Math.floor((W * H) / 8000), 120);
  particles = [];
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

function drawLines() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d = Math.sqrt(dx*dx + dy*dy);
      if (d < 130) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0,229,255,${0.08 * (1 - d/130)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  drawLines();
  requestAnimationFrame(animateParticles);
}

resizeCanvas();
initParticles();
animateParticles();

window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
canvas.parentElement.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});
canvas.parentElement.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

/* ═══════════════════════════════════════════
   WAVE BACKGROUND CANVAS
   ═══════════════════════════════════════════ */
const waveCanvas = document.getElementById('wave-canvas');
const wCtx = waveCanvas.getContext('2d');
let wW, wH, wTime = 0;

function resizeWave() {
  const hero = waveCanvas.parentElement;
  wW = waveCanvas.width = hero.offsetWidth;
  wH = waveCanvas.height = hero.offsetHeight;
}

function drawWaves() {
  wCtx.clearRect(0, 0, wW, wH);
  const waves = [
    { amp: 30, freq: 0.008, speed: 0.02, color: 'rgba(0,229,255,0.06)', yOff: 0.7 },
    { amp: 20, freq: 0.012, speed: 0.03, color: 'rgba(124,77,255,0.05)', yOff: 0.72 },
    { amp: 25, freq: 0.006, speed: 0.015, color: 'rgba(255,64,129,0.04)', yOff: 0.75 },
  ];
  waves.forEach(w => {
    wCtx.beginPath();
    const baseY = wH * w.yOff;
    for (let x = 0; x <= wW; x += 2) {
      const y = baseY + Math.sin(x * w.freq + wTime * w.speed) * w.amp
        + Math.sin(x * w.freq * 2.3 + wTime * w.speed * 1.5) * w.amp * 0.4;
      x === 0 ? wCtx.moveTo(x, y) : wCtx.lineTo(x, y);
    }
    wCtx.lineTo(wW, wH);
    wCtx.lineTo(0, wH);
    wCtx.closePath();
    wCtx.fillStyle = w.color;
    wCtx.fill();
  });
  wTime++;
  requestAnimationFrame(drawWaves);
}

resizeWave();
drawWaves();
window.addEventListener('resize', resizeWave);

/* ═══════════════════════════════════════════
   TYPING ANIMATION
   ═══════════════════════════════════════════ */
const typingEl = document.getElementById('typing-text');
const phrases = [
  'Building AI Tools',
  'Exploring AR',
  'Creating Interactive Simulations',
  'Engineering Digital Experiences'
];
let phraseIdx = 0, charIdx = 0, deleting = false;

function typeLoop() {
  const current = phrases[phraseIdx];
  if (deleting) {
    charIdx--;
    typingEl.textContent = current.substring(0, charIdx);
    if (charIdx === 0) {
      deleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      setTimeout(typeLoop, 400);
      return;
    }
    setTimeout(typeLoop, 35);
  } else {
    charIdx++;
    typingEl.textContent = current.substring(0, charIdx);
    if (charIdx === current.length) {
      deleting = true;
      setTimeout(typeLoop, 2000);
      return;
    }
    setTimeout(typeLoop, 70);
  }
}
setTimeout(typeLoop, 1000);

/* ═══════════════════════════════════════════
   MOUSE PARALLAX ON HERO SHAPES
   ═══════════════════════════════════════════ */
const heroSection = document.querySelector('.hero');
const floatShapes = document.querySelectorAll('.float-shape');
heroSection.addEventListener('mousemove', e => {
  const rect = heroSection.getBoundingClientRect();
  const cx = (e.clientX - rect.left) / rect.width - 0.5;
  const cy = (e.clientY - rect.top) / rect.height - 0.5;
  floatShapes.forEach((s, i) => {
    const depth = (i + 1) * 8;
    s.style.transform = `translate(${cx * depth}px, ${cy * depth}px)`;
  });
});
heroSection.addEventListener('mouseleave', () => {
  floatShapes.forEach(s => s.style.transform = '');
});

/* ═══════════════════════════════════════════
   HEADER SCROLL
   ═══════════════════════════════════════════ */
const header = document.getElementById('site-header');
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      header.classList.toggle('scrolled', scrollY > 60);
      ticking = false;
    });
    ticking = true;
  }
});

/* ═══════════════════════════════════════════
   MOBILE NAV
   ═══════════════════════════════════════════ */
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');
navToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mainNav.classList.remove('open')));

/* ═══════════════════════════════════════════
   ACTIVE NAV HIGHLIGHT
   ═══════════════════════════════════════════ */
const sections = document.querySelectorAll('.section[id]');
const navLinks = mainNav.querySelectorAll('a');
function setActiveNav() {
  let cur = '';
  sections.forEach(s => { if (scrollY >= s.offsetTop - 160) cur = s.id; });
  navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + cur));
}
window.addEventListener('scroll', setActiveNav);
setActiveNav();

/* ═══════════════════════════════════════════
   SCROLL REVEAL
   ═══════════════════════════════════════════ */
const reveals = document.querySelectorAll('.reveal');
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
reveals.forEach(el => obs.observe(el));

// Stagger children
document.querySelectorAll('.projects-grid,.skills-grid,.cert-grid,.contact-grid,.about-highlights,.experiment-grid,.timeline').forEach(g => {
  g.querySelectorAll('.reveal').forEach((c, i) => { c.style.transitionDelay = (i * 0.1) + 's'; });
});

/* ═══════════════════════════════════════════
   3D TILT CARDS
   ═══════════════════════════════════════════ */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const cx = rect.width / 2, cy = rect.height / 2;
    const rotY = ((x - cx) / cx) * 6;
    const rotX = ((cy - y) / cy) * 6;
    card.style.transform = `translateY(-6px) perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

/* ═══════════════════════════════════════════
   SCROLL PROGRESS BAR
   ═══════════════════════════════════════════ */
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const scrollTop = document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  progressBar.style.width = progress + '%';
});

/* ═══════════════════════════════════════════
   MINI FOURIER PREVIEW CANVAS
   ═══════════════════════════════════════════ */
const miniCanvas = document.getElementById('mini-fourier');
if (miniCanvas) {
  const mCtx = miniCanvas.getContext('2d');
  let mTime = 0;
  function resizeMini() {
    miniCanvas.width = miniCanvas.parentElement.offsetWidth;
    miniCanvas.height = 100;
  }
  function drawMini() {
    const w = miniCanvas.width, h = miniCanvas.height;
    mCtx.clearRect(0, 0, w, h);
    mCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = x / w * Math.PI * 6;
      const y = h/2 + Math.sin(t + mTime*0.03)*15 + Math.sin(t*2.5 + mTime*0.05)*10 + Math.sin(t*4 + mTime*0.02)*5;
      x === 0 ? mCtx.moveTo(x, y) : mCtx.lineTo(x, y);
    }
    mCtx.strokeStyle = 'rgba(0,229,255,0.7)';
    mCtx.lineWidth = 2;
    mCtx.stroke();
    // Second wave
    mCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = x / w * Math.PI * 6;
      const y = h/2 + Math.sin(t*1.5 + mTime*0.04)*12 + Math.sin(t*3 + mTime*0.025)*8;
      x === 0 ? mCtx.moveTo(x, y) : mCtx.lineTo(x, y);
    }
    mCtx.strokeStyle = 'rgba(124,77,255,0.5)';
    mCtx.lineWidth = 1.5;
    mCtx.stroke();
    mTime++;
    requestAnimationFrame(drawMini);
  }
  resizeMini();
  drawMini();
  window.addEventListener('resize', resizeMini);
}

/* ═══════════════════════════════════════════
   EXPERIMENT LAB
   ═══════════════════════════════════════════ */

// -- Wave Simulator --
const waveSim = document.getElementById('wave-sim-canvas');
if (waveSim) {
  const wsCtx = waveSim.getContext('2d');
  const wsAmp = document.getElementById('ws-amp');
  const wsFreq = document.getElementById('ws-freq');
  const wsPhase = document.getElementById('ws-phase');
  let wsTime = 0;

  function resizeWaveSim() {
    waveSim.width = waveSim.parentElement.offsetWidth;
    waveSim.height = 200;
  }

  function drawWaveSim() {
    const w = waveSim.width, h = waveSim.height;
    const amp = parseFloat(wsAmp.value);
    const freq = parseFloat(wsFreq.value);
    const phase = parseFloat(wsPhase.value);
    wsCtx.clearRect(0, 0, w, h);
    // Grid
    wsCtx.strokeStyle = 'rgba(255,255,255,0.05)';
    wsCtx.lineWidth = 1;
    for (let y = 0; y <= h; y += 40) { wsCtx.beginPath(); wsCtx.moveTo(0,y); wsCtx.lineTo(w,y); wsCtx.stroke(); }
    for (let x = 0; x <= w; x += 40) { wsCtx.beginPath(); wsCtx.moveTo(x,0); wsCtx.lineTo(x,h); wsCtx.stroke(); }
    // Center line
    wsCtx.strokeStyle = 'rgba(255,255,255,0.1)';
    wsCtx.beginPath(); wsCtx.moveTo(0,h/2); wsCtx.lineTo(w,h/2); wsCtx.stroke();
    // Wave
    wsCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = x / w * Math.PI * 8;
      const y = h/2 + Math.sin(t * freq + phase + wsTime * 0.04) * amp * (h/2.5) / 100;
      x === 0 ? wsCtx.moveTo(x, y) : wsCtx.lineTo(x, y);
    }
    wsCtx.strokeStyle = '#00e5ff';
    wsCtx.lineWidth = 2.5;
    wsCtx.shadowColor = '#00e5ff';
    wsCtx.shadowBlur = 10;
    wsCtx.stroke();
    wsCtx.shadowBlur = 0;
    wsTime++;
    requestAnimationFrame(drawWaveSim);
  }
  resizeWaveSim();
  drawWaveSim();
  window.addEventListener('resize', resizeWaveSim);
  // Live value display
  [wsAmp, wsFreq, wsPhase].forEach(s => {
    s.addEventListener('input', () => {
      s.nextElementSibling.textContent = s.value;
    });
  });
}

// -- Lissajous Curve Generator --
const lissCanvas = document.getElementById('liss-canvas');
if (lissCanvas) {
  const lCtx = lissCanvas.getContext('2d');
  const lFreqA = document.getElementById('liss-freqA');
  const lFreqB = document.getElementById('liss-freqB');
  const lPhase = document.getElementById('liss-phase');
  let lTime = 0;
  let lTrail = [];

  function resizeLiss() {
    lissCanvas.width = lissCanvas.parentElement.offsetWidth;
    lissCanvas.height = 250;
    lTrail = [];
  }

  function drawLiss() {
    const w = lissCanvas.width, h = lissCanvas.height;
    const fA = parseFloat(lFreqA.value);
    const fB = parseFloat(lFreqB.value);
    const ph = parseFloat(lPhase.value);
    const cx = w / 2, cy = h / 2;
    const rx = Math.min(w, h) * 0.38;
    const ry = rx;

    lCtx.fillStyle = 'rgba(4,6,14,0.08)';
    lCtx.fillRect(0, 0, w, h);

    const t = lTime * 0.02;
    const px = cx + Math.sin(fA * t + ph) * rx;
    const py = cy + Math.sin(fB * t) * ry;
    lTrail.push({ x: px, y: py });
    if (lTrail.length > 600) lTrail.shift();

    lCtx.beginPath();
    lTrail.forEach((p, i) => {
      i === 0 ? lCtx.moveTo(p.x, p.y) : lCtx.lineTo(p.x, p.y);
    });
    lCtx.strokeStyle = 'rgba(124,77,255,0.8)';
    lCtx.lineWidth = 1.5;
    lCtx.stroke();

    // Draw dot at current position
    lCtx.beginPath();
    lCtx.arc(px, py, 4, 0, Math.PI * 2);
    lCtx.fillStyle = '#00e5ff';
    lCtx.shadowColor = '#00e5ff';
    lCtx.shadowBlur = 12;
    lCtx.fill();
    lCtx.shadowBlur = 0;

    lTime++;
    requestAnimationFrame(drawLiss);
  }
  resizeLiss();
  drawLiss();
  window.addEventListener('resize', resizeLiss);
  [lFreqA, lFreqB, lPhase].forEach(s => {
    s.addEventListener('input', () => {
      s.nextElementSibling.textContent = s.value;
      lTrail = [];
    });
  });
}

// -- Signal Mixer --
const mixCanvas = document.getElementById('mix-canvas');
if (mixCanvas) {
  const mxCtx = mixCanvas.getContext('2d');
  const mxF1 = document.getElementById('mix-f1');
  const mxF2 = document.getElementById('mix-f2');
  const mxF3 = document.getElementById('mix-f3');
  let mxTime = 0;

  function resizeMix() {
    mixCanvas.width = mixCanvas.parentElement.offsetWidth;
    mixCanvas.height = 200;
  }

  function drawMix() {
    const w = mixCanvas.width, h = mixCanvas.height;
    const f1 = parseFloat(mxF1.value);
    const f2 = parseFloat(mxF2.value);
    const f3 = parseFloat(mxF3.value);
    mxCtx.clearRect(0, 0, w, h);
    // Grid
    mxCtx.strokeStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y <= h; y += 40) { mxCtx.beginPath(); mxCtx.moveTo(0,y); mxCtx.lineTo(w,y); mxCtx.stroke(); }
    mxCtx.strokeStyle = 'rgba(255,255,255,0.1)';
    mxCtx.beginPath(); mxCtx.moveTo(0,h/2); mxCtx.lineTo(w,h/2); mxCtx.stroke();

    // Individual waves (faded)
    const colors = ['rgba(0,229,255,0.2)','rgba(124,77,255,0.2)','rgba(255,64,129,0.2)'];
    [f1,f2,f3].forEach((f, idx) => {
      mxCtx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = x / w * Math.PI * 8;
        const y = h/2 + Math.sin(t * f + mxTime * 0.04) * (h/6);
        x === 0 ? mxCtx.moveTo(x, y) : mxCtx.lineTo(x, y);
      }
      mxCtx.strokeStyle = colors[idx];
      mxCtx.lineWidth = 1;
      mxCtx.stroke();
    });

    // Mixed signal
    mxCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = x / w * Math.PI * 8;
      const y = h/2 + (
        Math.sin(t * f1 + mxTime * 0.04) +
        Math.sin(t * f2 + mxTime * 0.04) +
        Math.sin(t * f3 + mxTime * 0.04)
      ) * (h/8);
      x === 0 ? mxCtx.moveTo(x, y) : mxCtx.lineTo(x, y);
    }
    mxCtx.strokeStyle = '#00e676';
    mxCtx.lineWidth = 2.5;
    mxCtx.shadowColor = '#00e676';
    mxCtx.shadowBlur = 8;
    mxCtx.stroke();
    mxCtx.shadowBlur = 0;
    mxTime++;
    requestAnimationFrame(drawMix);
  }
  resizeMix();
  drawMix();
  window.addEventListener('resize', resizeMix);
  [mxF1, mxF2, mxF3].forEach(s => {
    s.addEventListener('input', () => {
      s.nextElementSibling.textContent = s.value;
    });
  });
}

/* ═══════════════════════════════════════════
   AI CHATBOT
   ═══════════════════════════════════════════ */
const chatToggle = document.getElementById('chat-toggle');
const chatPanel = document.getElementById('chat-panel');
const chatClose = document.getElementById('chat-close');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatChips = document.querySelectorAll('.chat-chip');

const responses = {
  about: "Hi! I'm Atharva Arun Dighe, an IT Engineering student (FY) at MIT Academy of Engineering, Alandi. I'm passionate about AI, emerging technologies, and building interactive simulations. PRN: 202501080218.",
  skills: "My skills include:\n• C — Data structures & systems programming\n• Python — Scripting, automation & AI tools\n• HTML/CSS/JS — Modern web development\n• Augmented Reality — Currently learning!",
  projects: "I've built two major projects:\n\n1️⃣ Superpositional Fourier Simulation — An interactive physics simulation with real-time Fourier synthesis, wave superposition, oscilloscope mode, and built-in audio.\n\n2️⃣ Project Elmotion — An innovative project solving real-world problems through technology and AI tools.",
  contact: "You can reach me at:\n📧 Email: a99380459@gmail.com\n🐙 GitHub: github.com/a99380459-ui\n💼 LinkedIn: linkedin.com/in/atharva-dighe",
  education: "I'm a First Year IT Engineering student at MIT Academy of Engineering, Alandi (Pune). PRN: 202501080218.",
  interests: "I'm deeply interested in:\n🤖 Artificial Intelligence\n🔬 Physics Simulations\n👓 Augmented Reality\n🌐 New & Emerging Technologies",
  hello: "Hey there! 👋 I'm Atharva's AI assistant. Ask me about his skills, projects, education, or anything else!",
  hi: "Hey there! 👋 I'm Atharva's AI assistant. Ask me about his skills, projects, education, or anything else!",
};

const fallback = "I'm not sure about that, but you can ask me about Atharva's skills, projects, education, interests, or contact info! 😊";

function findResponse(input) {
  const lower = input.toLowerCase().trim();
  for (const key in responses) {
    if (lower.includes(key)) return responses[key];
  }
  if (lower.includes('who') || lower.includes('yourself') || lower.includes('name')) return responses.about;
  if (lower.includes('learn') || lower.includes('tech') || lower.includes('know')) return responses.skills;
  if (lower.includes('work') || lower.includes('build') || lower.includes('made')) return responses.projects;
  if (lower.includes('email') || lower.includes('github') || lower.includes('reach')) return responses.contact;
  if (lower.includes('college') || lower.includes('study') || lower.includes('prn')) return responses.education;
  return fallback;
}

function addMessage(text, isUser) {
  const msg = document.createElement('div');
  msg.className = 'chat-msg ' + (isUser ? 'chat-user' : 'chat-bot');
  msg.textContent = text;
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleSend() {
  const val = chatInput.value.trim();
  if (!val) return;
  addMessage(val, true);
  chatInput.value = '';
  // Typing indicator
  const typing = document.createElement('div');
  typing.className = 'chat-msg chat-bot chat-typing';
  typing.innerHTML = '<span></span><span></span><span></span>';
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  setTimeout(() => {
    typing.remove();
    addMessage(findResponse(val), false);
  }, 600 + Math.random() * 400);
}

chatToggle.addEventListener('click', () => {
  chatPanel.classList.toggle('open');
  if (chatPanel.classList.contains('open') && chatMessages.children.length === 0) {
    setTimeout(() => addMessage("Hey! 👋 I'm Atharva's AI assistant. Ask me anything about his skills, projects, or background!", false), 400);
  }
});
chatClose.addEventListener('click', () => chatPanel.classList.remove('open'));
chatSend.addEventListener('click', handleSend);
chatInput.addEventListener('keypress', e => { if (e.key === 'Enter') handleSend(); });
chatChips.forEach(chip => {
  chip.addEventListener('click', () => {
    chatInput.value = chip.textContent;
    handleSend();
  });
});

})();
