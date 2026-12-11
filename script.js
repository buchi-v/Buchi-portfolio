// Mobile navigation
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

// Reveal sections as they enter the viewport
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Arrange skill badges around a 3D sphere
const balls = [...document.querySelectorAll('.skill-ball')];
const radius = window.innerWidth < 680 ? 145 : 190;
balls.forEach((ball, i) => {
  const phi = Math.acos(-1 + (2 * i + 1) / balls.length);
  const theta = Math.sqrt(balls.length * Math.PI) * phi;
  const x = Math.cos(theta) * Math.sin(phi);
  const y = Math.sin(theta) * Math.sin(phi);
  const z = Math.cos(phi);
  ball.style.transform = `translate3d(${x * radius}px, ${y * radius}px, ${z * radius}px)`;
  ball.style.zIndex = String(Math.round((z + 1) * 10));
});
const stage = document.getElementById('skillStage');
const cloud = document.getElementById('skillCloud');
stage.addEventListener('pointermove', e => {
  const rect = stage.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - .5;
  const y = (e.clientY - rect.top) / rect.height - .5;
  cloud.style.animation = 'none';
  cloud.style.transform = `rotateY(${x * 30}deg) rotateX(${-y * 25}deg)`;
});
stage.addEventListener('pointerleave', () => {
  cloud.style.animation = '';
  cloud.style.transform = '';
});

// Ambient particle field
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
let particles = [];
let width, height;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth; height = window.innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({length: Math.min(75, Math.floor(width / 17))}, () => ({
    x: Math.random() * width, y: Math.random() * height,
    r: Math.random() * 1.5 + .35, vx: (Math.random() - .5) * .22,
    vy: (Math.random() - .5) * .22, a: Math.random() * .5 + .15
  }));
}
function drawParticles() {
  ctx.clearRect(0, 0, width, height);
  particles.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(112,190,255,${p.a})`; ctx.fill();
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 105) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(83,153,220,${.11 * (1 - distance / 105)})`;
        ctx.lineWidth = .6; ctx.stroke();
      }
    }
  });
  requestAnimationFrame(drawParticles);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
drawParticles();

// Contact form opens a pre-addressed email (no backend required)
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const subject = encodeURIComponent(`Portfolio enquiry from ${data.get('name')}`);
  const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
  window.location.href = `mailto:cyprianhossana2@gmail.com?subject=${subject}&body=${body}`;
});
document.getElementById('year').textContent = new Date().getFullYear();

// Project demo viewer: play uploaded walkthroughs, or show image-preview notice.
const demoModal = document.getElementById('demoModal');
const demoVideo = document.getElementById('demoVideo');
const imageDemo = document.getElementById('imageDemo');
const demoTitle = document.getElementById('demoTitle');
document.querySelectorAll('.demo-button').forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();
    demoTitle.textContent = button.dataset.title || 'Project demo';
    demoVideo.pause();
    demoVideo.removeAttribute('src');
    demoVideo.classList.remove('show');
    imageDemo.classList.remove('show');
    if (button.dataset.video) {
      demoVideo.src = button.dataset.video;
      demoVideo.classList.add('show');
      demoVideo.load();
    } else {
      imageDemo.innerHTML = '';
      const artwork = button.closest('.project-card').querySelector('.project-art').cloneNode(true);
      artwork.removeAttribute('data-preview');
      imageDemo.appendChild(artwork);
      imageDemo.classList.add('show');
    }
    demoModal.classList.add('open');
    demoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });
});
function closeDemo() {
  demoModal.classList.remove('open');
  demoModal.setAttribute('aria-hidden', 'true');
  demoVideo.pause();
  demoVideo.removeAttribute('src');
  demoVideo.load();
  document.body.style.overflow = '';
}
demoModal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeDemo));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeDemo(); });
