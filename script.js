document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Mobile Navigation Toggle
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    const closeMobileMenu = () => {
        if (!navMenu || !hamburger) return;
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
    };

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });

        document.querySelectorAll('.nav-link, .nav-cta').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    // 2. Scroll Progress, Navbar State, Scroll Spy & Back-to-Top
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTopBtn = document.getElementById('backToTop');
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (scrollProgress && docHeight > 0) {
            const progress = Math.min(100, (scrollTop / docHeight) * 100);
            scrollProgress.style.width = `${progress}%`;
        }

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollTop > 24);
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle('show', scrollTop > 360);
        }

        let currentId = 'home';
        sections.forEach(section => {
            const top = section.offsetTop - 130;
            if (scrollTop >= top) {
                currentId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${currentId}`);
        });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // 3. Hero Interactive Showcase Tabs
    const showcaseTabs = document.querySelectorAll('.showcase-tab');
    const stagePanes = document.querySelectorAll('.stage-pane');
    let autoCycleTimer = null;

    const activateShowcaseTab = (panelName) => {
        showcaseTabs.forEach(tab => {
            const isMatch = tab.dataset.panel === panelName;
            tab.classList.toggle('active', isMatch);
            tab.setAttribute('aria-selected', String(isMatch));
        });

        stagePanes.forEach(pane => {
            pane.classList.toggle('active', pane.dataset.pane === panelName);
        });
    };

    if (showcaseTabs.length > 0) {
        showcaseTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                if (autoCycleTimer) {
                    clearInterval(autoCycleTimer);
                    autoCycleTimer = null;
                }
                activateShowcaseTab(tab.dataset.panel);
            });
        });

        if (!prefersReducedMotion) {
            const panelOrder = Array.from(showcaseTabs).map(t => t.dataset.panel);
            let idx = 0;
            autoCycleTimer = setInterval(() => {
                idx = (idx + 1) % panelOrder.length;
                activateShowcaseTab(panelOrder[idx]);
            }, 4200);
        }
    }

    // 4. Animated Stat Counters
    const counters = document.querySelectorAll('.counter');
    const animateCounter = (el) => {
        const target = Number(el.dataset.target || 0);
        if (prefersReducedMotion || target <= 0) {
            el.textContent = String(target);
            return;
        }

        const duration = 1200;
        const startTime = performance.now();

        const step = (now) => {
            const elapsed = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            el.textContent = String(Math.round(target * eased));
            if (elapsed < 1) {
                requestAnimationFrame(step);
            }
        };

        requestAnimationFrame(step);
    };

    if (counters.length > 0) {
        const counterObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        counters.forEach(c => counterObserver.observe(c));
    }

    // 5. Scroll Reveal Observer
    const revealEls = document.querySelectorAll('[data-reveal]');
    if (revealEls.length > 0) {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            revealEls.forEach(el => el.classList.add('revealed'));
        } else {
            const revealObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        obs.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.14,
                rootMargin: '0px 0px -40px 0px'
            });

            revealEls.forEach(el => revealObserver.observe(el));
        }
    }

    // 6. Interactive Portfolio Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.dataset.filter;

            portfolioItems.forEach(item => {
                const match = filterValue === 'all' || item.dataset.category === filterValue;
                item.classList.toggle('hide', !match);
                if (match) {
                    item.classList.add('revealed');
                }
            });
        });
    });

    // 7. Case Study Detail Modal
    const projectDetails = {
        ecommerce: {
            category: 'Web Application // 2026',
            title: 'E-Commerce Platform',
            summary: 'Perancangan dan pengembangan platform toko online berkecepatan tinggi dengan integrasi gerbang pembayaran instan, sinkronisasi stok otomatis, dan dasbor analitik penjualan real-time.',
            specs: [
                { label: 'Fokus Utama', value: 'Kecepatan & Konversi' },
                { label: 'Core Web Vitals', value: '99 / 100 Score' },
                { label: 'Integrasi', value: 'Payment Gateway & Kurir' },
                { label: 'Dampak', value: '+38% Pertumbuhan Checkout' }
            ]
        },
        finance: {
            category: 'UI/UX Design // 2026',
            title: 'Mobile Finance App',
            summary: 'Desain sistem antarmuka aplikasi pencatatan keuangan pribadi yang menyederhanakan pelacakan pengeluaran harian, pengingat tagihan, dan visualisasi arus kas bulanan.',
            specs: [
                { label: 'Deliverables', value: 'Wireframe, UI Kit, Prototype' },
                { label: 'Standar Akses', value: 'WCAG AA Contrast' },
                { label: 'Desain Token', value: '64+ Komponen Modular' },
                { label: 'Hasil Uji', value: '94% Task Completion' }
            ]
        },
        corporate: {
            category: 'Visual Branding // 2025',
            title: 'Corporate Identity Suite',
            summary: 'Transformasi identitas visual menyeluruh untuk perusahaan manufaktur nasional, mencakup perancangan ulang logo, sistem grid komunikasi, tipografi korporat, dan pedoman merek lengkap.',
            specs: [
                { label: 'Cakupan', value: 'Logo, Brand Book, Stationery' },
                { label: 'Format Aset', value: 'Vector & Digital Guidelines' },
                { label: 'Aplikasi', value: 'Kemasan, Web & Sosial Media' },
                { label: 'Durasi', value: '4 Minggu Terstruktur' }
            ]
        }
    };

    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalCategory = document.getElementById('modalCategory');
    const modalTitle = document.getElementById('modalTitle');
    const modalSummary = document.getElementById('modalSummary');
    const modalSpecs = document.getElementById('modalSpecs');

    const closeModal = () => {
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-open-project]').forEach(trigger => {
        trigger.addEventListener('click', () => {
            const key = trigger.dataset.openProject;
            const data = projectDetails[key];
            if (!data || !modal) return;

            modalCategory.textContent = data.category;
            modalTitle.textContent = data.title;
            modalSummary.textContent = data.summary;
            modalSpecs.innerHTML = data.specs
                .map(s => `<div class="spec-box"><span>${s.label}</span><strong>${s.value}</strong></div>`)
                .join('');

            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
            closeMobileMenu();
        }
    });

    // 8. Copy Email Utility
    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const text = btn.dataset.copy;
            const labelEl = btn.querySelector('span');
            try {
                await navigator.clipboard.writeText(text);
                if (labelEl) {
                    const prev = labelEl.textContent;
                    labelEl.textContent = 'Tersalin!';
                    setTimeout(() => { labelEl.textContent = prev; }, 2000);
                }
            } catch {
                window.location.href = `mailto:${text}`;
            }
        });
    });

    // 9. Contact Form Validation & Inline Feedback
    const contactForm = document.getElementById('contactForm');
    const formFeedback = document.getElementById('formFeedback');

    if (contactForm && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const service = document.getElementById('serviceType').value;
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                formFeedback.className = 'form-feedback error';
                formFeedback.textContent = 'Mohon lengkapi nama, alamat email, dan detail proyek Anda.';
                return;
            }

            const waText = encodeURIComponent(
                `Halo Makmur Jaya Creative Group,\nNama: ${name}\nEmail: ${email}\nLayanan: ${service}\nDetail: ${message}`
            );

            formFeedback.className = 'form-feedback success';
            formFeedback.innerHTML = `Terima kasih, <strong>${escapeHtml(name)}</strong>. Pesan Anda telah tercatat. <a href="https://wa.me/62895634282792?text=${waText}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;font-weight:700;">Lanjutkan via WhatsApp</a> untuk respons lebih cepat.`;
            contactForm.reset();
        });
    }

    function escapeHtml(str) {
        return str.replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[ch]);
    }
});
