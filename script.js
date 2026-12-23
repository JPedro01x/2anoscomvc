const start = new Date(2024, 11, 25, 0, 0, 0);
const pad = value => String(value).padStart(2, '0');
function updateCounter() {
  let remaining = Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000));
  const days = Math.floor(remaining / 86400); remaining %= 86400;
  const hours = Math.floor(remaining / 3600); remaining %= 3600;
  const minutes = Math.floor(remaining / 60); const seconds = remaining % 60;
  document.querySelector('#days').textContent = String(days).padStart(3, '0');
  document.querySelector('#hours').textContent = pad(hours);
  document.querySelector('#minutes').textContent = pad(minutes);
  const secondNode = document.querySelector('#seconds');
  if (secondNode.textContent !== pad(seconds)) {
    secondNode.textContent = pad(seconds);
    secondNode.classList.remove('tick');
    void secondNode.offsetWidth;
    secondNode.classList.add('tick');
  }
}
updateCounter(); setInterval(updateCounter, 1000);
const topButton = document.querySelector('.to-top');
window.addEventListener('scroll', () => topButton.classList.toggle('visible', window.scrollY > 450), { passive: true });
const themeToggle = document.querySelector('#theme-toggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
function setTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeIcon.textContent = dark ? '☀' : '☾';
  themeToggle.setAttribute('aria-label', dark ? 'Ativar tema claro' : 'Ativar tema escuro');
  themeToggle.title = dark ? 'Ativar tema claro' : 'Ativar tema escuro';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#211918' : '#251b1a';
}
let savedTheme = 'light';
try { savedTheme = localStorage.getItem('anniversary-theme') || 'light'; } catch {}
setTheme(savedTheme);
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('anniversary-theme', next); } catch {}
});
// Reveal sections and memories as they enter the viewport.
const revealTargets = document.querySelectorAll('.section-heading, .counter, .since, .quote-band > *, .memory, .letter-card, .final-note > *');
revealTargets.forEach((element, index) => {
  element.classList.add('reveal');
  if (element.classList.contains('memory')) element.style.transitionDelay = `${(index % 4) * 90}ms`;
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
  }), { threshold: .13, rootMargin: '0px 0px -35px 0px' });
  revealTargets.forEach(element => observer.observe(element));
} else revealTargets.forEach(element => element.classList.add('in-view'));
// Tiny hearts appear where the visitor taps or clicks.
document.addEventListener('pointerdown', event => {
  if (event.target.closest('a,button')) return;
  createFloatingHeart(event.clientX, event.clientY, true);
});
function createFloatingHeart(x, y, isTap = false) {
  const heart = document.createElement('span');
  heart.className = 'floating-heart'; heart.textContent = Math.random() > .25 ? '♡' : '♥';
  heart.style.left = `${x}px`; heart.style.top = `${y}px`;
  heart.style.setProperty('--drift', `${Math.round(Math.random() * 70 - 35)}px`);
  if (!isTap) heart.classList.add('ambient-heart');
  document.body.append(heart); setTimeout(() => heart.remove(), 3200);
}
// Corações discretos sobem sozinhos em pontos diferentes da página.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    if (document.hidden) return;
    createFloatingHeart(window.innerWidth * (.08 + Math.random() * .84), window.innerHeight + 12);
  }, 700);
}
// Melodia instrumental original, com timbre suave de cordas dedilhadas.
let audioContext, playing = false, oscillators = [], musicTimers = [];
const musicButton = document.querySelector('#music');
musicButton.addEventListener('click', async () => {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (playing) { oscillators.forEach(o => { try { o.stop(); } catch {} }); oscillators = []; musicTimers.forEach(clearTimeout); musicTimers=[]; playing = false; musicButton.classList.remove('active'); musicButton.setAttribute('aria-label', 'Tocar música'); return; }
  await audioContext.resume();
  const master = audioContext.createGain(); master.gain.value=.48; master.connect(audioContext.destination);
  const beat=.42, startAt=audioContext.currentTime+.08;
  // Frase original em Ré maior, com pequenos arpejos de acompanhamento.
  const melody=[587.33,659.25,739.99,880,739.99,659.25,587.33,493.88,554.37,659.25,739.99,659.25,554.37,493.88,440,493.88];
  const chords=[[293.66,369.99,440],[246.94,293.66,369.99],[220,277.18,329.63],[196,246.94,293.66]];
  function pluck(frequency, at, length, volume, bright=false){
    const osc=audioContext.createOscillator(), gain=audioContext.createGain(), filter=audioContext.createBiquadFilter();
    osc.type=bright?'triangle':'sine';osc.frequency.setValueAtTime(frequency,at);filter.type='lowpass';filter.frequency.value=bright?2100:1300;
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.015);gain.gain.exponentialRampToValueAtTime(.0001,at+length);
    osc.connect(filter).connect(gain).connect(master);osc.start(at);osc.stop(at+length+.03);oscillators.push(osc);
  }
  melody.forEach((frequency,index)=>{
    const at=startAt+index*beat;pluck(frequency,at,.55,.12,true);
    if(index%4===0){const chord=chords[Math.floor(index/4)%chords.length];chord.forEach((note,j)=>pluck(note,at+j*.11,1.45,.045,false));pluck(chord[0]/2,at,1.4,.07,false)}
  });
  playing = true; musicButton.classList.add('active'); musicButton.setAttribute('aria-label', 'Parar música'); musicButton.title='Parar música';
  musicTimers.push(setTimeout(() => { if (playing) { playing = false; musicButton.classList.remove('active'); musicButton.setAttribute('aria-label', 'Tocar música');musicButton.title='Tocar música';oscillators=[]; } }, melody.length*beat*1000+1800));
});
