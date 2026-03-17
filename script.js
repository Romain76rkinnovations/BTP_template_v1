document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. MENU BURGER MOBILE (avec aria-expanded)
    // ==========================================================================
    const burgerBtn = document.getElementById('burger-btn');
    const navMenu = document.getElementById('nav-menu');

    if (burgerBtn && navMenu) {
        burgerBtn.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('show');
            burgerBtn.setAttribute('aria-expanded', isOpen);
            const icon = burgerBtn.querySelector('i');
            if (isOpen) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });

        const navLinks = document.querySelectorAll('.nav-links a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('show');
                burgerBtn.setAttribute('aria-expanded', 'false');
                const icon = burgerBtn.querySelector('i');
                if (icon) icon.classList.replace('fa-times', 'fa-bars');
            });
        });
    }

    // ==========================================================================
    // 2. STICKY HEADER
    // ==========================================================================
    const header = document.getElementById('navbar');
    if (header) {
        let lastScrollState = false;
        window.addEventListener('scroll', () => {
            const shouldBeScrolled = window.scrollY > 50;
            if (shouldBeScrolled !== lastScrollState) {
                header.classList.toggle('scrolled', shouldBeScrolled);
                lastScrollState = shouldBeScrolled;
            }
        }, { passive: true });
    }

    // ==========================================================================
    // 3. FADE IN ANIMATIONS
    // ==========================================================================
    const fadeElements = document.querySelectorAll('.fade-in');
    if (fadeElements.length > 0) {
        const fadeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        fadeElements.forEach(el => fadeObserver.observe(el));
    }

    // ==========================================================================
    // 4. ANIMATION DES COMPTEURS (requestAnimationFrame — plus fluide)
    // ==========================================================================
    const stats = document.querySelectorAll('.stat-number');
    let statsAnimated = false;

    const animateCounters = () => {
        const duration = 2000; // 2 secondes
        const startTime = performance.now();

        const step = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Easing: ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);

            stats.forEach(stat => {
                const target = +stat.getAttribute('data-target');
                stat.innerText = Math.round(eased * target);
            });

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                // S'assurer qu'on arrive exactement à la cible
                stats.forEach(stat => {
                    stat.innerText = stat.getAttribute('data-target');
                });
            }
        };

        requestAnimationFrame(step);
    };

    const statsSection = document.querySelector('.stats-dark');
    if (statsSection && stats.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !statsAnimated) {
                animateCounters();
                statsAnimated = true;
                observer.unobserve(statsSection);
            }
        }, { threshold: 0.5 });
        observer.observe(statsSection);
    }

    // ==========================================================================
    // 5. GESTION DES ONGLETS DYNAMIQUES (TABS SERVICES — avec aria)
    // ==========================================================================
    const serviceTabs = document.querySelectorAll('#service-tabs li');
    const servicePanels = document.querySelectorAll('.service-panel');

    if (serviceTabs.length > 0 && servicePanels.length > 0) {
        serviceTabs.forEach(tab => {
            tab.addEventListener('click', function () {
                // Désactiver tous les onglets
                serviceTabs.forEach(t => {
                    t.classList.remove('active');
                    t.setAttribute('aria-selected', 'false');
                });

                // Activer l'onglet cliqué
                this.classList.add('active');
                this.setAttribute('aria-selected', 'true');

                // Cacher tous les panneaux
                servicePanels.forEach(panel => {
                    panel.classList.remove('active-panel');
                });

                // Afficher le bon panneau
                const targetId = this.getAttribute('data-target');
                const targetPanel = document.getElementById(targetId);
                if (targetPanel) {
                    targetPanel.classList.add('active-panel');
                }
            });
        });
    }

    // ==========================================================================
    // 6. BACK TO TOP
    // ==========================================================================
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        let backToTopVisible = false;
        window.addEventListener('scroll', () => {
            const shouldShow = window.scrollY > 400;
            if (shouldShow !== backToTopVisible) {
                backToTopBtn.classList.toggle('show', shouldShow);
                backToTopVisible = shouldShow;
            }
        }, { passive: true });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ==========================================================================
    // 7. BANDEAU COOKIE RGPD
    // ==========================================================================
    const cookieBanner = document.getElementById('cookie-banner');
    const btnAcceptCookies = document.getElementById('btn-accept-cookies');
    const btnRefuseCookies = document.getElementById('btn-refuse-cookies');

    if (cookieBanner && btnAcceptCookies && btnRefuseCookies) {
        const cookieConsent = localStorage.getItem('batipro_cookie_consent');
        if (!cookieConsent) {
            setTimeout(() => { cookieBanner.classList.add('show'); }, 1500);
        }

        btnAcceptCookies.addEventListener('click', () => {
            localStorage.setItem('batipro_cookie_consent', 'accepted');
            cookieBanner.classList.remove('show');
        });

        btnRefuseCookies.addEventListener('click', () => {
            localStorage.setItem('batipro_cookie_consent', 'refused');
            cookieBanner.classList.remove('show');
        });
    }

    // ==========================================================================
    // 8. VALIDATION & SOUMISSION DU FORMULAIRE DE CONTACT
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Récupérer les champs
            const name = contactForm.querySelector('#contact-name');
            const email = contactForm.querySelector('#contact-email');
            const rgpd = contactForm.querySelector('#form-rgpd');

            // Reset feedback
            formFeedback.className = 'form-feedback';
            formFeedback.textContent = '';

            // Validation
            if (!name.value.trim()) {
                showFeedback('Veuillez renseigner votre nom.', 'error');
                name.focus();
                return;
            }

            if (!email.value.trim() || !isValidEmail(email.value)) {
                showFeedback('Veuillez renseigner un email valide.', 'error');
                email.focus();
                return;
            }

            if (!rgpd.checked) {
                showFeedback('Veuillez accepter la politique de confidentialité.', 'error');
                return;
            }

            // Simuler l'envoi (remplacer par un vrai fetch en production)
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
            submitBtn.disabled = true;

            setTimeout(() => {
                showFeedback('Votre demande a bien été envoyée ! Nous vous recontacterons sous 48h.', 'success');
                contactForm.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 1500);
        });
    }

    function showFeedback(message, type) {
        if (formFeedback) {
            formFeedback.textContent = message;
            formFeedback.className = 'form-feedback ' + type;
        }
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ==========================================================================
    // 9. ANIMATION BLUEPRINT — PLAN ARCHITECTURAL RÉALISTE (Canvas)
    // ==========================================================================
    const blueprintCanvas = document.getElementById('blueprint-canvas');
    const blueprintContainer = document.getElementById('blueprint-container');

    if (blueprintCanvas && blueprintContainer) {
        const ctx = blueprintCanvas.getContext('2d');
        let W, H, cx, cy, S;
        let particles = [];
        let started = false;
        let t0 = 0;

        // Palette
        const B = { r: 60, g: 145, b: 255 };    // Bleu clair pour les traits
        const BD = { r: 30, g: 80, b: 180 };     // Bleu profond pour glow
        const BG = '#070d1a';                      // Fond très sombre

        function resize() {
            const r = blueprintContainer.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = r.width; H = r.height;
            blueprintCanvas.width = W * dpr;
            blueprintCanvas.height = H * dpr;
            blueprintCanvas.style.width = W + 'px';
            blueprintCanvas.style.height = H + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = W / 2;
            cy = H / 2 - 10;
            S = Math.min(W, H) / 620;
        }

        // ============ PLAN ARCHITECTURE DÉTAILLÉ ============
        // Toutes les coordonnées relatives au centre, multipliées par S

        function p(x, y) { return { x: cx + x * S, y: cy + y * S }; }

        // Dessine un mur double trait (réaliste)
        function drawWall(x1, y1, x2, y2, thickness, alpha) {
            const a = p(x1, y1), b = p(x2, y2);
            const dx = b.x - a.x, dy = b.y - a.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len === 0) return;
            const nx = (-dy / len) * thickness * S * 0.5;
            const ny = (dx / len) * thickness * S * 0.5;

            // Remplissage mur
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.06})`;
            ctx.beginPath();
            ctx.moveTo(a.x + nx, a.y + ny);
            ctx.lineTo(b.x + nx, b.y + ny);
            ctx.lineTo(b.x - nx, b.y - ny);
            ctx.lineTo(a.x - nx, a.y - ny);
            ctx.closePath();
            ctx.fill();

            // Contours du mur
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha})`;
            ctx.lineWidth = 1.2 * S;
            ctx.beginPath();
            ctx.moveTo(a.x + nx, a.y + ny);
            ctx.lineTo(b.x + nx, b.y + ny);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(a.x - nx, a.y - ny);
            ctx.lineTo(b.x - nx, b.y - ny);
            ctx.stroke();

            // Caps
            ctx.lineWidth = 1 * S;
            ctx.beginPath();
            ctx.moveTo(a.x + nx, a.y + ny);
            ctx.lineTo(a.x - nx, a.y - ny);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(b.x + nx, b.y + ny);
            ctx.lineTo(b.x - nx, b.y - ny);
            ctx.stroke();
        }

        // Dessine un arc de porte (quart de cercle)
        function drawDoor(x, y, radius, startAngle, endAngle, alpha) {
            const pt = p(x, y);
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.45})`;
            ctx.lineWidth = 0.8 * S;
            ctx.setLineDash([3 * S, 3 * S]);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, radius * S, startAngle, endAngle);
            ctx.stroke();
            ctx.setLineDash([]);
            // Trait du battant
            const ex = pt.x + Math.cos(endAngle) * radius * S;
            const ey = pt.y + Math.sin(endAngle) * radius * S;
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.6})`;
            ctx.lineWidth = 1 * S;
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(ex, ey);
            ctx.stroke();
        }

        // Dessine une fenêtre (3 traits parallèles)
        function drawWindow(x1, y1, x2, y2, alpha) {
            const a = p(x1, y1), b = p(x2, y2);
            const dx = b.x - a.x, dy = b.y - a.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            const nx = (-dy / len) * 4 * S, ny = (dx / len) * 4 * S;

            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.7})`;
            ctx.lineWidth = 1.5 * S;
            // Trait central (verre)
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.stroke();
            // Traits extérieurs (cadre)
            ctx.lineWidth = 0.8 * S;
            ctx.beginPath();
            ctx.moveTo(a.x + nx, a.y + ny); ctx.lineTo(b.x + nx, b.y + ny);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(a.x - nx, a.y - ny); ctx.lineTo(b.x - nx, b.y - ny);
            ctx.stroke();
            // Traverses
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            ctx.beginPath();
            ctx.moveTo(mx + nx, my + ny); ctx.lineTo(mx - nx, my - ny);
            ctx.stroke();
        }

        // Trait fin utilitaire
        function drawLine(x1, y1, x2, y2, alpha, lw, dash) {
            const a = p(x1, y1), b = p(x2, y2);
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha})`;
            ctx.lineWidth = (lw || 0.8) * S;
            if (dash) ctx.setLineDash(dash.map(d => d * S));
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.stroke();
            if (dash) ctx.setLineDash([]);
        }

        // Rectangle fin (mobilier)
        function drawRect(x, y, w, h, alpha, lw) {
            const pt = p(x, y);
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha})`;
            ctx.lineWidth = (lw || 0.7) * S;
            ctx.strokeRect(pt.x, pt.y, w * S, h * S);
        }

        // Ellipse (lavabo, WC)
        function drawEllipse(x, y, rx, ry, alpha, lw) {
            const pt = p(x, y);
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha})`;
            ctx.lineWidth = (lw || 0.7) * S;
            ctx.beginPath();
            ctx.ellipse(pt.x, pt.y, rx * S, ry * S, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Arc (baignoire arrondie)
        function drawArc(x, y, r, sa, ea, alpha, lw) {
            const pt = p(x, y);
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha})`;
            ctx.lineWidth = (lw || 0.7) * S;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, r * S, sa, ea);
            ctx.stroke();
        }

        // Ligne de cote avec flèches
        function drawDimension(x1, y1, x2, y2, text, offset, alpha) {
            const a = p(x1, y1), b = p(x2, y2);
            const dx = b.x - a.x, dy = b.y - a.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            const nx = (-dy / len) * offset * S;
            const ny = (dx / len) * offset * S;

            const a2 = { x: a.x + nx, y: a.y + ny };
            const b2 = { x: b.x + nx, y: b.y + ny };

            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.4})`;
            ctx.lineWidth = 0.5 * S;

            // Lignes d'attache
            ctx.beginPath();
            ctx.moveTo(a.x + nx * 0.3, a.y + ny * 0.3);
            ctx.lineTo(a2.x + nx * 0.15, a2.y + ny * 0.15);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(b.x + nx * 0.3, b.y + ny * 0.3);
            ctx.lineTo(b2.x + nx * 0.15, b2.y + ny * 0.15);
            ctx.stroke();

            // Ligne de cote
            ctx.beginPath();
            ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y);
            ctx.stroke();

            // Flèches (petits traits à 45°)
            const arrowSize = 4 * S;
            const ux = dx / len, uy = dy / len;
            // Flèche début
            ctx.beginPath();
            ctx.moveTo(a2.x, a2.y);
            ctx.lineTo(a2.x + (ux + ny / len * 0.5) * arrowSize, a2.y + (uy - nx / len * 0.5) * arrowSize);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(a2.x, a2.y);
            ctx.lineTo(a2.x + (ux - ny / len * 0.5) * arrowSize, a2.y + (uy + nx / len * 0.5) * arrowSize);
            ctx.stroke();
            // Flèche fin
            ctx.beginPath();
            ctx.moveTo(b2.x, b2.y);
            ctx.lineTo(b2.x + (-ux + ny / len * 0.5) * arrowSize, b2.y + (-uy - nx / len * 0.5) * arrowSize);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(b2.x, b2.y);
            ctx.lineTo(b2.x + (-ux - ny / len * 0.5) * arrowSize, b2.y + (-uy + nx / len * 0.5) * arrowSize);
            ctx.stroke();

            // Texte
            const midX = (a2.x + b2.x) / 2;
            const midY = (a2.y + b2.y) / 2;
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.55})`;
            ctx.font = `500 ${9 * S}px 'Inter', sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const angle = Math.atan2(dy, dx);
            ctx.save();
            ctx.translate(midX, midY);
            ctx.rotate(angle);
            // Fond pour lisibilité
            const tw = ctx.measureText(text).width;
            ctx.fillStyle = BG;
            ctx.fillRect(-tw / 2 - 4 * S, -7 * S, tw + 8 * S, 14 * S);
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.55})`;
            ctx.fillText(text, 0, 1);
            ctx.restore();
        }

        // ============ DESSIN DU PLAN COMPLET ============
        function drawPlan(alpha) {
            // ------- MURS EXTÉRIEURS -------
            const T = 8; // épaisseur murs extérieurs
            drawWall(-190, -150, 190, -150, T, alpha);   // Nord
            drawWall(190, -150, 190, 170, T, alpha);     // Est
            drawWall(190, 170, -190, 170, T, alpha);     // Sud
            drawWall(-190, 170, -190, -150, T, alpha);   // Ouest

            // Porche entrée (décrochement sud)
            drawWall(-50, 170, -50, 200, T, alpha);
            drawWall(-50, 200, 70, 200, T, alpha);
            drawWall(70, 200, 70, 170, T, alpha);

            // ------- MURS INTÉRIEURS -------
            const Ti = 5; // épaisseur cloisons
            // Séparation séjour/cuisine (horizontal)
            drawWall(-190, 15, -55, 15, Ti, alpha * 0.9);
            drawWall(15, 15, 190, 15, Ti, alpha * 0.9);

            // Couloir vertical central
            drawWall(-25, -150, -25, 15, Ti, alpha * 0.9);
            drawWall(15, -150, 15, 15, Ti, alpha * 0.9);

            // Séparation chambres haut
            drawWall(-190, -45, -25, -45, Ti, alpha * 0.9);
            drawWall(15, -45, 190, -45, Ti, alpha * 0.9);

            // SDB séparation
            drawWall(95, -150, 95, -45, Ti, alpha * 0.9);

            // Chambre gauche séparation
            drawWall(-105, -150, -105, -45, Ti, alpha * 0.9);

            // Cellier / buanderie
            drawWall(120, 15, 120, 90, Ti, alpha * 0.85);
            drawWall(120, 90, 190, 90, Ti, alpha * 0.85);

            // ------- PORTES (arcs de cercle) -------
            drawDoor(-25, -100, 30, 0, -Math.PI / 2, alpha);
            drawDoor(15, -100, 30, Math.PI, Math.PI * 1.5, alpha);
            drawDoor(-55, 15, 28, -Math.PI / 2, 0, alpha);
            drawDoor(-105, -85, 28, 0, -Math.PI / 2, alpha);
            drawDoor(95, -85, 28, Math.PI, Math.PI * 1.5, alpha);
            drawDoor(15, -85, 28, Math.PI, Math.PI * 1.5, alpha);
            drawDoor(120, 50, 28, Math.PI, Math.PI * 1.5, alpha);
            // Porte entrée
            drawDoor(-50, 185, 35, 0, -Math.PI / 2, alpha);

            // ------- FENÊTRES -------
            drawWindow(-150, -150, -60, -150, alpha);
            drawWindow(50, -150, 140, -150, alpha);
            drawWindow(190, -100, 190, -10, alpha);
            drawWindow(190, 60, 190, 140, alpha);
            drawWindow(-190, -100, -190, -10, alpha);
            drawWindow(-190, 50, -190, 130, alpha);
            drawWindow(-120, 170, -60, 170, alpha);
            drawWindow(80, 170, 160, 170, alpha);

            // ------- MOBILIER DÉTAILLÉ -------
            const fa = alpha * 0.4;

            // === CUISINE (bas gauche) ===
            // Plan de travail en L
            drawRect(-180, 25, 115, 15, fa, 0.6);
            drawRect(-180, 25, 15, 70, fa, 0.6);
            // Évier double bac
            drawRect(-130, 28, 30, 9, fa * 1.2, 0.8);
            drawLine(-115, 28, -115, 37, fa, 0.5);
            // Plaque de cuisson (4 ronds)
            drawEllipse(-90, 32, 4, 4, fa, 0.5);
            drawEllipse(-80, 32, 3, 3, fa, 0.5);
            drawEllipse(-90, 38, 3, 3, fa, 0.5);
            drawEllipse(-80, 38, 4, 4, fa, 0.5);
            // Réfrigérateur
            drawRect(-175, 80, 18, 25, fa, 0.6);
            drawLine(-175, 92, -157, 92, fa, 0.5);
            // Îlot central
            drawRect(-120, 70, 50, 25, fa, 0.7);

            // === SÉJOUR (bas droite) ===
            // Canapé en L
            drawRect(30, 100, 75, 20, fa, 0.6);
            drawRect(30, 100, 20, 55, fa, 0.6);
            // Table basse
            drawRect(60, 115, 35, 18, fa * 0.8, 0.5);
            // Meuble TV
            drawRect(30, 55, 60, 10, fa, 0.6);

            // === CELLIER (bas droite coin) ===
            // Machine à laver
            drawRect(135, 25, 22, 22, fa, 0.6);
            drawEllipse(146, 36, 7, 7, fa, 0.5);
            // Étagère
            drawRect(170, 25, 12, 55, fa, 0.5);

            // === CHAMBRE 1 (haut gauche) ===
            // Lit double
            drawRect(-175, -135, 60, 78, fa, 0.7);
            // Oreiller gauche
            drawRect(-170, -130, 22, 12, fa * 0.8, 0.5);
            // Oreiller droite
            drawRect(-143, -130, 22, 12, fa * 0.8, 0.5);
            // Table de chevet gauche
            drawRect(-185, -105, 12, 12, fa, 0.5);
            // Table de chevet droite
            drawRect(-110, -105, 12, 12, fa, 0.5);

            // === CHAMBRE 2 (haut centre-droit) ===
            // Lit simple
            drawRect(25, -135, 55, 78, fa, 0.7);
            // Oreiller
            drawRect(35, -130, 35, 12, fa * 0.8, 0.5);
            // Bureau
            drawRect(25, -55, 50, 14, fa, 0.6);
            // Chaise (cercle)
            drawEllipse(50, -65, 6, 6, fa, 0.5);

            // === SALLE DE BAINS (haut droite) ===
            // Baignoire
            drawRect(105, -138, 35, 70, fa, 0.7);
            drawArc(122, -105, 14, 0, Math.PI * 2, fa * 0.6, 0.5);
            // Coins arrondis baignoire
            drawArc(115, -128, 8, -Math.PI / 2, 0, fa * 0.5, 0.5);
            drawArc(130, -128, 8, Math.PI, Math.PI * 1.5, fa * 0.5, 0.5);
            // Lavabo
            drawRect(150, -138, 28, 18, fa, 0.6);
            drawEllipse(164, -128, 8, 5, fa * 0.8, 0.6);
            // WC
            drawRect(150, -75, 18, 25, fa, 0.6);
            drawEllipse(159, -60, 7, 9, fa, 0.6);

            // === DRESSING (haut gauche, entre mur extérieur et chambre) ===
            // Penderie
            drawRect(-105, -140, 75, 10, fa, 0.5);
            drawLine(-105, -135, -30, -135, fa * 0.7, 0.4, [2, 3]);

            // === ESCALIER COULOIR ===
            for (let i = 0; i < 8; i++) {
                drawLine(-22, -140 + i * 10, 12, -140 + i * 10, fa * 0.8, 0.5);
            }
            // Flèche montée
            drawLine(-5, -140, -5, -65, fa * 0.6, 0.6);
            drawLine(-5, -65, -10, -72, fa * 0.6, 0.5);
            drawLine(-5, -65, 0, -72, fa * 0.6, 0.5);

            // === ENTRÉE ===
            // Paillasson
            drawRect(-30, 178, 40, 12, fa * 0.5, 0.4);
        }

        // ============ ANNOTATIONS ============
        function drawAnnotations(alpha) {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Labels pièces
            ctx.font = `700 ${8.5 * S}px 'Montserrat', sans-serif`;
            ctx.letterSpacing = `${1.5 * S}px`;
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.35})`;

            const labels = [
                ['SÉJOUR', 70, 85], ['CUISINE', -110, 60],
                ['CHAMBRE 1', -145, -95], ['CHAMBRE 2', 55, -95],
                ['SDB', 140, -95], ['ENTRÉE', 10, 185],
                ['CELLIER', 155, 55]
            ];
            labels.forEach(([t, x, y]) => {
                const pt = p(x, y);
                ctx.fillText(t, pt.x, pt.y);
            });

            // Surfaces en m²
            ctx.font = `400 ${7 * S}px 'Inter', sans-serif`;
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.22})`;
            const surfaces = [
                ['38.5 m²', 70, 100], ['18.2 m²', -110, 73],
                ['14.8 m²', -145, -82], ['12.5 m²', 55, -82],
                ['6.8 m²', 140, -82], ['4.2 m²', 155, 68]
            ];
            surfaces.forEach(([t, x, y]) => {
                const pt = p(x, y);
                ctx.fillText(t, pt.x, pt.y);
            });

            ctx.letterSpacing = '0px';

            // Cotes extérieures
            drawDimension(-190, -150, 190, -150, '12.600', -20, alpha);
            drawDimension(190, -150, 190, 170, '10.600', 20, alpha);
            drawDimension(-50, 200, 70, 200, '4.000', 18, alpha);
        }

        // ============ CARTOUCHE PRO ============
        function drawCartouche(alpha) {
            const cw = 160 * S, ch = 75 * S;
            const cx2 = W - 25 * S, cy2 = H - 20 * S;
            const x = cx2 - cw, y = cy2 - ch;

            // Fond
            ctx.fillStyle = `rgba(10, 18, 40, ${alpha * 0.85})`;
            ctx.fillRect(x, y, cw, ch);

            // Bordure
            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.35})`;
            ctx.lineWidth = 1 * S;
            ctx.strokeRect(x, y, cw, ch);
            // Ligne de séparation titre
            ctx.beginPath();
            ctx.moveTo(x, y + 22 * S);
            ctx.lineTo(x + cw, y + 22 * S);
            ctx.stroke();
            // Séparation verticale
            ctx.beginPath();
            ctx.moveTo(x + cw * 0.55, y + 22 * S);
            ctx.lineTo(x + cw * 0.55, y + ch);
            ctx.stroke();

            // Textes
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.7})`;
            ctx.font = `800 ${8 * S}px 'Montserrat', sans-serif`;
            ctx.fillText('BATIPRO', x + 8 * S, y + 12 * S);

            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.3})`;
            ctx.font = `600 ${5.5 * S}px 'Inter', sans-serif`;
            ctx.textAlign = 'right';
            ctx.fillText('ARCHITECTURE', x + cw - 8 * S, y + 10 * S);
            ctx.fillText('& INGÉNIERIE', x + cw - 8 * S, y + 18 * S);

            ctx.textAlign = 'left';
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.25})`;
            ctx.font = `400 ${5.5 * S}px 'Inter', sans-serif`;

            const info = [
                ['Projet :', 'Villa Résidentielle'],
                ['Phase :', 'PRO - DCE'],
                ['Plan :', 'RDC - 1/100'],
            ];
            info.forEach(([label, val], i) => {
                const ly = y + 32 * S + i * 13 * S;
                ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.22})`;
                ctx.fillText(label, x + 8 * S, ly);
                ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.4})`;
                ctx.fillText(val, x + 42 * S, ly);
            });

            // Colonne droite
            const info2 = [
                ['Date :', '17/03/2026'],
                ['Éch. :', '1 : 100'],
                ['Réf. :', 'BP-2026-042'],
            ];
            info2.forEach(([label, val], i) => {
                const ly = y + 32 * S + i * 13 * S;
                ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.22})`;
                ctx.fillText(label, x + cw * 0.55 + 8 * S, ly);
                ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.4})`;
                ctx.fillText(val, x + cw * 0.55 + 32 * S, ly);
            });
        }

        // ============ BOUSSOLE NORD ============
        function drawNorth(alpha) {
            const nx = 35 * S, ny = 35 * S;
            const r = 14 * S;

            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.3})`;
            ctx.lineWidth = 0.8 * S;
            ctx.beginPath();
            ctx.arc(nx, ny, r, 0, Math.PI * 2);
            ctx.stroke();

            // Flèche nord
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.5})`;
            ctx.beginPath();
            ctx.moveTo(nx, ny - r + 2 * S);
            ctx.lineTo(nx - 4 * S, ny + 2 * S);
            ctx.lineTo(nx, ny - 1 * S);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.25})`;
            ctx.beginPath();
            ctx.moveTo(nx, ny - r + 2 * S);
            ctx.lineTo(nx + 4 * S, ny + 2 * S);
            ctx.lineTo(nx, ny - 1 * S);
            ctx.closePath();
            ctx.fill();

            // N
            ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.5})`;
            ctx.font = `700 ${8 * S}px 'Montserrat', sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('N', nx, ny + 8 * S);
        }

        // ============ GRILLE DE FOND ============
        function drawGrid(alpha) {
            const gs = 20 * S, gl = 100 * S;

            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.025})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            for (let x = cx % gs; x < W; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
            for (let y = cy % gs; y < H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
            ctx.stroke();

            ctx.strokeStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${alpha * 0.05})`;
            ctx.beginPath();
            for (let x = cx % gl; x < W; x += gl) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
            for (let y = cy % gl; y < H; y += gl) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
            ctx.stroke();
        }

        // ============ PARTICULES ============
        function samplePointsOnPlan() {
            // Échantillonner des points le long des murs et éléments
            const points = [];
            const segments = [
                // Murs extérieurs
                [-190, -150, 190, -150], [190, -150, 190, 170], [190, 170, -190, 170], [-190, 170, -190, -150],
                [-50, 170, -50, 200], [-50, 200, 70, 200], [70, 200, 70, 170],
                // Murs intérieurs
                [-190, 15, -55, 15], [15, 15, 190, 15],
                [-25, -150, -25, 15], [15, -150, 15, 15],
                [-190, -45, -25, -45], [15, -45, 190, -45],
                [95, -150, 95, -45], [-105, -150, -105, -45],
                [120, 15, 120, 90], [120, 90, 190, 90],
            ];

            segments.forEach(([x1, y1, x2, y2]) => {
                const len = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
                const count = Math.max(4, Math.round(len / 4));
                for (let i = 0; i < count; i++) {
                    const t = Math.random();
                    points.push({
                        tx: cx + (x1 + (x2 - x1) * t) * S,
                        ty: cy + (y1 + (y2 - y1) * t) * S,
                    });
                }
            });
            return points;
        }

        function createParticles() {
            particles = [];
            const targets = samplePointsOnPlan();

            targets.forEach(pt => {
                const angle = Math.random() * Math.PI * 2;
                const dist = 200 + Math.random() * 400;
                particles.push({
                    x: pt.tx + Math.cos(angle) * dist,
                    y: pt.ty + Math.sin(angle) * dist,
                    sx: pt.tx + Math.cos(angle) * dist,
                    sy: pt.ty + Math.sin(angle) * dist,
                    tx: pt.tx, ty: pt.ty,
                    size: 1 + Math.random() * 2,
                    delay: Math.random() * 0.6,
                    alpha: 0,
                });
            });

            // Ajout de particules flottantes (ambiance)
            for (let i = 0; i < 80; i++) {
                particles.push({
                    x: Math.random() * W, y: Math.random() * H,
                    sx: Math.random() * W, sy: Math.random() * H,
                    tx: Math.random() * W, ty: Math.random() * H,
                    size: 0.5 + Math.random() * 1,
                    delay: Math.random() * 2,
                    alpha: 0, ambient: true,
                });
            }
        }

        // ============ EASINGS ============
        function easeInOutQuart(t) {
            return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
        }
        function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

        // ============ BOUCLE PRINCIPALE ============
        const CONVERGE_DURATION = 3.8;
        const PLAN_FADE_START = 2.5;
        const PLAN_FADE_DURATION = 2.0;
        const DETAIL_START = 4.0;
        const DETAIL_DURATION = 1.5;

        function render(ts) {
            if (!t0) t0 = ts;
            const elapsed = (ts - t0) / 1000;

            ctx.clearRect(0, 0, W, H);

            // Fond
            ctx.fillStyle = BG;
            ctx.fillRect(0, 0, W, H);

            // Glow central subtil
            const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
            grd.addColorStop(0, `rgba(${BD.r}, ${BD.g}, ${BD.b}, 0.06)`);
            grd.addColorStop(1, 'transparent');
            ctx.fillStyle = grd;
            ctx.fillRect(0, 0, W, H);

            // Grille
            const gridAlpha = Math.min(elapsed / 2, 1);
            drawGrid(gridAlpha);

            // --- Particules ---
            particles.forEach(pt => {
                const t = Math.max(0, elapsed - pt.delay);
                if (pt.ambient) {
                    // Flottantes
                    pt.alpha = 0.08 + 0.05 * Math.sin(elapsed * 0.8 + pt.sx);
                    pt.x = pt.sx + Math.sin(elapsed * 0.3 + pt.sy * 0.01) * 30;
                    pt.y = pt.sy + Math.cos(elapsed * 0.25 + pt.sx * 0.01) * 30;
                } else {
                    const prog = Math.min(t / CONVERGE_DURATION, 1);
                    const e = easeInOutQuart(prog);
                    pt.x = pt.sx + (pt.tx - pt.sx) * e;
                    pt.y = pt.sy + (pt.ty - pt.sy) * e;

                    if (prog < 1) {
                        const wobble = (1 - prog) * 4;
                        pt.x += Math.sin(elapsed * 2.5 + pt.sx * 0.1) * wobble;
                        pt.y += Math.cos(elapsed * 2 + pt.sy * 0.1) * wobble;
                    }

                    const fadeIn = Math.min(t / 0.5, 1);
                    // Les particules deviennent moins visibles quand le plan vectoriel apparaît
                    const planAlpha = Math.max(0, Math.min((elapsed - PLAN_FADE_START) / PLAN_FADE_DURATION, 1));
                    const fadeOut = 1 - planAlpha * 0.7;
                    pt.alpha = fadeIn * 0.5 * fadeOut;
                    if (prog >= 1) {
                        pt.alpha *= 0.6 + 0.15 * Math.sin(elapsed * 1.8 + pt.tx * 0.05);
                    }
                }

                const displaySize = pt.size * (pt.ambient ? 1 : (1 + (1 - Math.min((Math.max(0, elapsed - pt.delay)) / CONVERGE_DURATION, 1)) * 1.8));

                ctx.beginPath();
                ctx.arc(pt.x, pt.y, displaySize, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${B.r}, ${B.g}, ${B.b}, ${pt.alpha})`;
                ctx.shadowColor = `rgba(${B.r}, ${B.g}, ${B.b}, ${pt.alpha * 0.5})`;
                ctx.shadowBlur = pt.ambient ? 4 : 8;
                ctx.fill();
                ctx.shadowBlur = 0;
            });

            // --- Plan vectoriel (apparaît progressivement) ---
            const planProgress = easeOutCubic(Math.max(0, Math.min((elapsed - PLAN_FADE_START) / PLAN_FADE_DURATION, 1)));
            if (planProgress > 0.01) {
                ctx.globalAlpha = planProgress;
                drawPlan(0.85);
                ctx.globalAlpha = 1;
            }

            // --- Annotations & détails ---
            const detailProgress = easeOutCubic(Math.max(0, Math.min((elapsed - DETAIL_START) / DETAIL_DURATION, 1)));
            if (detailProgress > 0.01) {
                ctx.globalAlpha = detailProgress;
                drawAnnotations(1);
                drawCartouche(1);
                drawNorth(1);
                ctx.globalAlpha = 1;
            }

            // Scan line subtile
            if (elapsed < 6) {
                const scanY = (elapsed % 4) / 4 * H;
                const scanGrd = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
                scanGrd.addColorStop(0, 'transparent');
                scanGrd.addColorStop(0.5, `rgba(${B.r}, ${B.g}, ${B.b}, 0.03)`);
                scanGrd.addColorStop(1, 'transparent');
                ctx.fillStyle = scanGrd;
                ctx.fillRect(0, scanY - 30, W, 60);
            }

            // Vignette
            const vig = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.3, cx, cy, Math.max(W, H) * 0.7);
            vig.addColorStop(0, 'transparent');
            vig.addColorStop(1, 'rgba(7, 13, 26, 0.5)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, W, H);

            requestAnimationFrame(render);
        }

        // ============ LANCEMENT ============
        const bpObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !started) {
                started = true;
                resize();
                createParticles();
                t0 = 0;
                requestAnimationFrame(render);
                bpObserver.unobserve(blueprintContainer);
            }
        }, { threshold: 0.25 });
        bpObserver.observe(blueprintContainer);

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (started) {
                    resize();
                    createParticles();
                    particles.forEach(pt => {
                        if (!pt.ambient) {
                            pt.sx = pt.tx; pt.sy = pt.ty;
                            pt.x = pt.tx; pt.y = pt.ty;
                        }
                    });
                }
            }, 200);
        });
    }

});