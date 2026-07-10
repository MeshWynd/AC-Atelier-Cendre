/* ==================================================================
   ATELIER CENDRE — Cinematic Interactions
   GSAP · ScrollTrigger · Lenis · SplitType · Swiper · Vanilla JS
   ================================================================== */
(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isDesktop = window.innerWidth >= 992 && !isTouch;

    document.getElementById('year').textContent = new Date().getFullYear();

    // Register GSAP plugins
    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    /* ============ LOADER ============ */
    const loader = document.getElementById('loader');
    const loaderCount = document.getElementById('loaderCount');
    const loaderBar = document.getElementById('loaderBar');

    let loadPct = 0;
    const loaderInterval = setInterval(() => {
        loadPct += Math.random() * 8 + 2;
        if (loadPct >= 100) { loadPct = 100; clearInterval(loaderInterval); onLoaderDone(); }
        loaderCount.textContent = String(Math.floor(loadPct)).padStart(2, '0');
        loaderBar.style.width = loadPct + '%';
    }, 90);

    function onLoaderDone() {
        setTimeout(() => {
            if (window.gsap) {
                gsap.to('.loader-inner', { y: -50, opacity: 0, duration: 0.8, ease: 'power3.inOut' });
                gsap.to(loader, {
                    yPercent: -100,
                    duration: 1.2,
                    ease: 'expo.inOut',
                    delay: 0.3,
                    onComplete: () => { loader.style.display = 'none'; initReveals(); }
                });
            } else {
                loader.style.display = 'none';
                initReveals();
            }
        }, 300);
    }

    /* ============ LENIS SMOOTH SCROLL ============ */
    let lenis = null;
    if (window.Lenis && !prefersReducedMotion) {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            smoothTouch: false,
            touchMultiplier: 1.2,
        });
        function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
        requestAnimationFrame(raf);

        if (window.ScrollTrigger) {
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((time) => lenis.raf(time * 1000));
            gsap.ticker.lagSmoothing(0);
        }
    }

    // Anchor scroll
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
            const href = a.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            const y = target.getBoundingClientRect().top + window.scrollY - 20;
            if (lenis) lenis.scrollTo(y, { duration: 1.4 });
            else window.scrollTo({ top: y, behavior: 'smooth' });
            document.getElementById('fsMenu').classList.remove('open');
            document.getElementById('navToggle').classList.remove('open');
        });
    });

    /* ============ NAV SCROLL STATE ============ */
    const nav = document.getElementById('siteNav');
    const scrollProgress = document.getElementById('scrollProgress');
    function updateScrollState() {
        const y = window.scrollY;
        nav.classList.toggle('scrolled', y > 40);
        const doc = document.documentElement;
        const total = doc.scrollHeight - window.innerHeight;
        scrollProgress.style.width = Math.min(100, (y / total) * 100) + '%';
    }
    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    /* ============ FULLSCREEN MENU ============ */
    const navToggle = document.getElementById('navToggle');
    const fsMenu = document.getElementById('fsMenu');
    navToggle.addEventListener('click', () => {
        const open = fsMenu.classList.toggle('open');
        navToggle.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    });

    /* ============ CUSTOM CURSOR ============ */
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    if (isDesktop && cursorDot && cursorRing) {
        let mx = 0, my = 0, rx = 0, ry = 0;
        window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`; });
        function loop() {
            rx += (mx - rx) * 0.15;
            ry += (my - ry) * 0.15;
            cursorRing.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
            requestAnimationFrame(loop);
        }
        loop();
        document.querySelectorAll('a, button, .story-card, .hs-slide, .gallery-item, .play-button, input, textarea, select').forEach(el => {
            el.addEventListener('mouseenter', () => cursorRing.classList.add('expand'));
            el.addEventListener('mouseleave', () => cursorRing.classList.remove('expand'));
        });
        document.addEventListener('mouseleave', () => { cursorDot.classList.add('hide'); cursorRing.classList.add('hide'); });
        document.addEventListener('mouseenter', () => { cursorDot.classList.remove('hide'); cursorRing.classList.remove('hide'); });
    }

    /* ============ MAGNETIC BUTTONS ============ */
    if (isDesktop) {
        document.querySelectorAll('.magnetic').forEach(el => {
            const strength = 0.35;
            el.addEventListener('mousemove', (e) => {
                const r = el.getBoundingClientRect();
                const x = e.clientX - (r.left + r.width / 2);
                const y = e.clientY - (r.top + r.height / 2);
                el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
            });
            el.addEventListener('mouseleave', () => { el.style.transform = 'translate(0,0)'; });
        });
    }

    /* ============ HERO PARALLAX ============ */
    if (isDesktop) {
        const heroLights = document.querySelectorAll('.hero-lights .light');
        window.addEventListener('mousemove', (e) => {
            const cx = (e.clientX / window.innerWidth) - 0.5;
            const cy = (e.clientY / window.innerHeight) - 0.5;
            heroLights.forEach((l, i) => {
                const speed = (i + 1) * 20;
                l.style.transform = `translate(${cx * speed}px, ${cy * speed}px)`;
            });
        });
    }

    /* ============ REVEALS (SplitType + GSAP) ============ */
    function initReveals() {
        if (prefersReducedMotion || !window.gsap || !window.ScrollTrigger) {
            document.querySelectorAll('[data-split]').forEach(el => el.style.opacity = 1);
            return;
        }

        // Split headings (character reveal from bottom)
        document.querySelectorAll('.hero-title').forEach(el => {
            const split = new SplitType(el, { types: 'chars, words' });
            gsap.set(split.chars, { yPercent: 110, opacity: 0 });
            gsap.to(split.chars, {
                yPercent: 0, opacity: 1,
                stagger: 0.02, duration: 1, ease: 'expo.out',
                delay: 0.35,
            });
        });

        document.querySelectorAll('.section-title, .showreel-title, .contact-title').forEach(el => {
            const split = new SplitType(el, { types: 'words, chars' });
            gsap.set(split.chars, { yPercent: 110, opacity: 0 });
            ScrollTrigger.create({
                trigger: el,
                start: 'top 85%',
                onEnter: () => {
                    gsap.to(split.chars, { yPercent: 0, opacity: 1, stagger: 0.015, duration: 0.9, ease: 'expo.out' });
                }
            });
        });

        // Hero sub — lines
        document.querySelectorAll('.hero-sub').forEach(el => {
            const split = new SplitType(el, { types: 'lines' });
            gsap.set(split.lines, { y: 30, opacity: 0 });
            gsap.to(split.lines, { y: 0, opacity: 1, stagger: 0.08, duration: 1, ease: 'expo.out', delay: 0.7 });
        });

        // Hero elements fade-in
        gsap.from('.hero-topline, .hero-ctas > *, .hero-meta > *', {
            opacity: 0, y: 20, duration: 1, stagger: 0.08, ease: 'power3.out', delay: 0.9
        });

        // Generic fade + rise for images, cards
        gsap.utils.toArray('.about-image, .story-card, .hs-slide, .tm-card, .tl-node, .stat-block, .acc-row, .faq-item, .gallery-item, .footer-word, .about-stats > div, .contact-info > div, .contact-map, .contact-socials, .hs-caption')
            .forEach(el => {
                gsap.from(el, {
                    y: 40, opacity: 0, duration: 1, ease: 'expo.out',
                    scrollTrigger: { trigger: el, start: 'top 88%' }
                });
            });

        // Lead text words
        document.querySelectorAll('.lead-text').forEach(el => {
            const split = new SplitType(el, { types: 'words' });
            gsap.set(split.words, { y: 20, opacity: 0 });
            ScrollTrigger.create({
                trigger: el,
                start: 'top 88%',
                onEnter: () => gsap.to(split.words, { y: 0, opacity: 1, stagger: 0.015, duration: 0.9, ease: 'expo.out' })
            });
        });

        // Parallax about image
        gsap.utils.toArray('.parallax').forEach(el => {
            const speed = parseFloat(el.dataset.speed || -4);
            gsap.to(el, {
                y: () => speed * 15,
                ease: 'none',
                scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
            });
        });

        // Horizontal scroll
        initHorizontalScroll();

        // Timeline node activation
        gsap.utils.toArray('.tl-node').forEach(node => {
            ScrollTrigger.create({
                trigger: node, start: 'top 70%', end: 'bottom 30%',
                onEnter: () => node.classList.add('active'),
                onLeaveBack: () => node.classList.remove('active'),
                onEnterBack: () => node.classList.add('active'),
            });
        });

        // Counters
        gsap.utils.toArray('.counter').forEach(el => {
            const target = parseInt(el.dataset.target || 0, 10);
            const obj = { v: 0 };
            ScrollTrigger.create({
                trigger: el, start: 'top 85%',
                onEnter: () => {
                    gsap.to(obj, {
                        v: target, duration: 2.4, ease: 'power3.out',
                        onUpdate: () => { el.textContent = Math.floor(obj.v); }
                    });
                }
            });
        });
    }

    /* ============ HORIZONTAL SCROLL PORTFOLIO ============ */
    function initHorizontalScroll() {
        const outer = document.getElementById('hscrollOuter');
        const track = document.getElementById('hscrollTrack');
        const bar = document.getElementById('hscrollBar');
        if (!outer || !track) return;

        // On mobile: just native horizontal scroll
        if (window.innerWidth < 992) {
            outer.style.overflowX = 'auto';
            outer.style.scrollSnapType = 'x mandatory';
            outer.querySelectorAll('.hs-slide').forEach(s => s.style.scrollSnapAlign = 'start');
            outer.addEventListener('scroll', () => {
                const pct = outer.scrollLeft / (outer.scrollWidth - outer.clientWidth);
                bar.style.width = Math.min(100, pct * 100) + '%';
            }, { passive: true });
            return;
        }

        // Desktop: GSAP pinned horizontal scroll
        const totalWidth = () => track.scrollWidth - window.innerWidth + 96;
        const tween = gsap.to(track, {
            x: () => -totalWidth(),
            ease: 'none',
            scrollTrigger: {
                trigger: outer,
                pin: true,
                start: 'top 10%',
                end: () => '+=' + totalWidth(),
                scrub: 0.8,
                invalidateOnRefresh: true,
                onUpdate: (self) => { bar.style.width = (self.progress * 100) + '%'; }
            }
        });
    }

    /* ============ FEATURED STORIES FILTER ============ */
    const filterBtns = document.querySelectorAll('.filters .filter');
    const stories = document.querySelectorAll('#masonry .story-card');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.filter;
            stories.forEach(card => {
                const match = cat === 'all' || card.dataset.cat === cat;
                card.classList.toggle('hidden', !match);
            });
            if (window.ScrollTrigger) ScrollTrigger.refresh();
        });
    });

    /* ============ SERVICES ACCORDION ============ */
    document.querySelectorAll('.acc-row .acc-head').forEach(head => {
        head.addEventListener('click', () => {
            const row = head.parentElement;
            const wasOpen = row.classList.contains('open');
            document.querySelectorAll('.acc-row.open').forEach(r => r.classList.remove('open'));
            if (!wasOpen) row.classList.add('open');
            if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 700);
        });
    });

    /* ============ FAQ ============ */
    document.querySelectorAll('.faq-item .faq-head').forEach(head => {
        head.addEventListener('click', () => {
            const item = head.parentElement;
            const wasOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach(f => f.classList.remove('open'));
            if (!wasOpen) item.classList.add('open');
            if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 700);
        });
    });

    /* ============ SHOWREEL MODAL ============ */
    const playBtn = document.getElementById('playBtn');
    const modal = document.getElementById('modalVideo');
    const modalVideoEl = document.getElementById('modalVideoEl');
    const modalClose = document.getElementById('modalClose');
    playBtn.addEventListener('click', () => {
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        modalVideoEl.play().catch(() => {});
        document.body.style.overflow = 'hidden';
    });
    function closeModal() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        modalVideoEl.pause();
        modalVideoEl.currentTime = 0;
        document.body.style.overflow = '';
    }
    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    /* ============ TESTIMONIALS SWIPER ============ */
    if (window.Swiper) {
        const swiper = new Swiper('.testimonials-swiper', {
            slidesPerView: 1.05,
            spaceBetween: 20,
            centeredSlides: false,
            loop: true,
            speed: 900,
            autoplay: { delay: 5000, disableOnInteraction: false },
            navigation: { nextEl: '.tm-next', prevEl: '.tm-prev' },
            breakpoints: {
                640: { slidesPerView: 1.4, spaceBetween: 24 },
                992: { slidesPerView: 2.2, spaceBetween: 28 },
                1400: { slidesPerView: 2.6, spaceBetween: 32 }
            }
        });
    }

    /* ============ GALLERY GRID + LIGHTBOX ============ */
    const galleryImages = [
        { src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'The Silver Sitting', num: '01' },
        { src: 'https://images.unsplash.com/photo-1506863530036-1efeddceb993?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Interior with Curtain', num: '02' },
        { src: 'https://images.pexels.com/photos/15649980/pexels-photo-15649980.jpeg', title: 'A Certain Softness', num: '03' },
        { src: 'https://images.unsplash.com/photo-1603189343302-e603f7add05a?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'The Language of Linen', num: '04' },
        { src: 'https://images.unsplash.com/photo-1562151270-c7d22ceb586a?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Half-Light Sitting', num: '05' },
        { src: 'https://images.unsplash.com/photo-1596993100471-c3905dafa78e?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Maison Verre', num: '06' },
        { src: 'https://images.unsplash.com/photo-1780399823440-6ecee7439b1a?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'The Long Coast', num: '07' },
        { src: 'https://images.unsplash.com/photo-1709377195538-5522ed0f9e10?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Portrait, Half-Turned', num: '08' },
        { src: 'https://images.unsplash.com/photo-1758901810612-55ba2c317a53?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Architecture, Awake', num: '09' },
        { src: 'https://images.unsplash.com/photo-1645492693393-7c92e2ae4af9?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Room with Column', num: '10' },
        { src: 'https://images.unsplash.com/photo-1568038479111-87bf80659645?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Untitled, in Ash', num: '11' },
        { src: 'https://images.unsplash.com/photo-1737365507770-5dccad417087?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'The Last Light', num: '12' },
        { src: 'https://images.unsplash.com/photo-1574015974293-817f0ebebb74?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Object & Cloth', num: '13' },
        { src: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'The Long Corridor', num: '14' },
        { src: 'https://images.pexels.com/photos/29433729/pexels-photo-29433729.png', title: 'Ash Composition', num: '15' },
        { src: 'https://images.unsplash.com/photo-1640357897497-599b4fc84f51?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Nocturne', num: '16' },
        { src: 'https://images.unsplash.com/photo-1515634928627-2a4e0dae3ddf?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Cendre & Marbre', num: '17' },
        { src: 'https://images.pexels.com/photos/31870834/pexels-photo-31870834.jpeg', title: 'Editorial Study', num: '18' },
        { src: 'https://images.unsplash.com/photo-1647108188039-4d5048f19a58?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Interior, N°II', num: '19' },
        { src: 'https://images.unsplash.com/photo-1536766768598-e09213fdcf22?crop=entropy&cs=srgb&fm=jpg&q=85', title: 'Portrait in Wool', num: '20' }
    ];
    const galleryGrid = document.getElementById('galleryGrid');
    galleryImages.forEach((img, i) => {
        const a = document.createElement('a');
        a.href = img.src;
        a.className = 'gallery-item';
        a.setAttribute('data-testid', `gallery-item-${i + 1}`);
        a.setAttribute('data-index', i);
        a.innerHTML = `
            <img src="${img.src}" alt="${img.title}" loading="lazy" />
            <div class="gi-caption"><em>N° ${img.num}</em>${img.title}</div>
        `;
        a.addEventListener('click', (e) => { e.preventDefault(); openLightbox(i); });
        galleryGrid.appendChild(a);
    });

    // Lightbox controls
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    const lbIndex = document.getElementById('lbIndex');
    const lbTitle = document.getElementById('lbTitle');
    let lbCurrent = 0;
    function openLightbox(i) {
        lbCurrent = i;
        renderLightbox();
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }
    function renderLightbox() {
        const item = galleryImages[lbCurrent];
        lbImg.src = item.src;
        lbImg.alt = item.title;
        lbTitle.textContent = item.title;
        lbIndex.textContent = String(lbCurrent + 1).padStart(2, '0') + ' / ' + String(galleryImages.length).padStart(2, '0');
    }
    function lbNext() { lbCurrent = (lbCurrent + 1) % galleryImages.length; renderLightbox(); }
    function lbPrev() { lbCurrent = (lbCurrent - 1 + galleryImages.length) % galleryImages.length; renderLightbox(); }

    document.getElementById('lbClose').addEventListener('click', closeLightbox);
    document.getElementById('lbNext').addEventListener('click', lbNext);
    document.getElementById('lbPrev').addEventListener('click', lbPrev);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') lbNext();
        if (e.key === 'ArrowLeft') lbPrev();
    });
    // Global esc for modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
        if (e.key === 'Escape' && fsMenu.classList.contains('open')) { fsMenu.classList.remove('open'); navToggle.classList.remove('open'); document.body.style.overflow = ''; }
    });

    /* ============ CONTACT FORM ============ */
    const contactForm = document.getElementById('contactForm');
    const submitBtn = contactForm.querySelector('.submit-btn');
    const formSuccess = document.getElementById('formSuccess');

    // Toggle "filled" state for select fields
    contactForm.querySelectorAll('select').forEach(sel => {
        sel.addEventListener('change', () => {
            sel.parentElement.classList.toggle('filled', !!sel.value);
        });
    });
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Basic validation
        const inputs = contactForm.querySelectorAll('input[required], select[required], textarea[required]');
        let valid = true;
        inputs.forEach(i => {
            if (!i.value.trim()) { valid = false; i.style.borderBottomColor = 'crimson'; setTimeout(() => i.style.borderBottomColor = '', 1500); }
        });
        if (!valid) return;

        submitBtn.classList.add('sent');
        formSuccess.classList.add('show');
        setTimeout(() => {
            contactForm.reset();
            submitBtn.classList.remove('sent');
            setTimeout(() => formSuccess.classList.remove('show'), 4000);
        }, 3200);
    });

    /* ============ NEWSLETTER ============ */
    const newsletterForm = document.getElementById('newsletterForm');
    const nlNote = document.getElementById('nlNote');
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = newsletterForm.querySelector('input').value.trim();
        if (!email) return;
        newsletterForm.reset();
        nlNote.textContent = '— thank you. two letters a year, no more.';
        setTimeout(() => { nlNote.textContent = ''; }, 5000);
    });

    /* ============ INITIAL RENDER (in case loader disabled) ============ */
    // Fallback: if reduced motion, skip loader
    if (prefersReducedMotion) {
        clearInterval(loaderInterval);
        loader.style.display = 'none';
        initReveals();
    }

})();
