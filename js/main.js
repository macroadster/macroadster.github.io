/**
 * macroadster.github.io — page interactions
 * Theme handling lives in starlight.js (Starlight.initTheme).
 */
(function () {
    'use strict';

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Blueprint hero: cycle schematics ---------- */
    (function blueprintHero() {
        const scenes = Array.from(document.querySelectorAll('.bp-scene'));
        if (!scenes.length) return;

        const names = ['INTERNET ROUTER', 'EMAIL', 'SEARCH ENGINE', 'CLOUD', 'SMART FACTORY', 'BITCOIN', 'ARTIFICIAL INTELLIGENCE'];
        const dwgEl = document.getElementById('bp-dwg');
        const nameEl = document.getElementById('bp-name');
        const dots = Array.from(document.querySelectorAll('.hero-cycledots i'));
        const sweep = document.querySelector('.bp-sweep');
        const INTERVAL = 5200;

        let current = 0;
        let timer = null;

        function activate(i) {
            scenes[i].classList.add('active');
            if (dwgEl) dwgEl.textContent = String(i + 1).padStart(2, '0');
            if (nameEl) nameEl.textContent = names[i] || '';
            dots.forEach((d, k) => d.classList.toggle('on', k === i));
            if (sweep && !reduced) {
                sweep.classList.remove('go');
                void sweep.offsetWidth; // restart animation
                sweep.classList.add('go');
            }
        }

        function goTo(i) {
            const next = (i + scenes.length) % scenes.length;
            const prev = scenes[current];
            current = next;
            if (prev !== scenes[next]) prev.classList.remove('active');
            activate(next);
        }

        function schedule() {
            timer = setInterval(() => goTo(current + 1), INTERVAL);
        }

        activate(0);
        schedule();

        // Pause the cycle while the tab is hidden
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(timer);
                timer = null;
            } else if (!timer) {
                schedule();
            }
        });
    })();

    /* ---------- Project cards: whole-card click target ---------- */
    (function projectCards() {
        const cards = document.querySelectorAll('.project-card');
        if (!cards.length) return;
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('a, button')) return; // native link click
                const link = card.querySelector('.project-links a');
                if (link) window.open(link.href, '_blank', 'noopener');
            });
        });
    })();

    /* ---------- Scroll progress bar ---------- */
    (function scrollProgress() {
        const bar = document.getElementById('scroll-progress-bar');
        if (!bar) return;
        let ticking = false;

        function update() {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
            bar.style.width = pct + '%';
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });
        update();
    })();

    /* ---------- Reveal on scroll ---------- */
    (function revealOnScroll() {
        const targets = document.querySelectorAll('[data-reveal]');
        if (!targets.length) return;

        if (reduced || !('IntersectionObserver' in window)) {
            targets.forEach(el => el.classList.add('revealed'));
            return;
        }

        // Stagger siblings inside the same parent
        const groups = new Map();
        targets.forEach(el => {
            const parent = el.parentElement;
            if (!groups.has(parent)) groups.set(parent, 0);
            const i = groups.get(parent);
            el.style.transitionDelay = (Math.min(i, 5) * 70) + 'ms';
            groups.set(parent, i + 1);
        });

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        targets.forEach(el => io.observe(el));
    })();

    /* ---------- Active nav link highlighting ---------- */
    (function activeNav() {
        const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .nav-menu-mobile a[href^="#"]'));
        if (!links.length || !('IntersectionObserver' in window)) return;

        const byId = new Map();
        links.forEach(link => {
            const id = link.getAttribute('href').slice(1);
            if (!byId.has(id)) byId.set(id, []);
            byId.get(id).push(link);
        });

        const sections = Array.from(byId.keys())
            .map(id => document.getElementById(id))
            .filter(Boolean);

        function setActive(id) {
            links.forEach(link => {
                const match = link.getAttribute('href') === '#' + id;
                link.classList.toggle('active', match);
                if (match) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        }

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: '-35% 0px -55% 0px' });

        sections.forEach(s => io.observe(s));
    })();

    /* ---------- Mobile menu: close on link click ---------- */
    (function mobileMenu() {
        const menu = document.getElementById('mobile-menu');
        const toggle = document.querySelector('[data-nav-toggle]');
        if (!menu || !toggle) return;

        menu.addEventListener('click', (e) => {
            if (e.target.closest('a')) {
                menu.classList.remove('active');
                toggle.classList.remove('active');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });
    })();

    /* ---------- Back to top ---------- */
    (function backToTop() {
        const btn = document.getElementById('back-to-top');
        if (!btn) return;
        let ticking = false;

        function update() {
            btn.classList.toggle('visible', window.scrollY > 700);
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });

        btn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        });

        update();
    })();
})();