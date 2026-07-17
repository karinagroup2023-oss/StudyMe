/* ===== SUPABASE (заявки и визиты) ===== */
// anon-ключ публичный по определению — доступ ограничен RLS-политиками
const SB_URL = 'https://kvhzixsmbqaoxdkofdbi.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt2aHppeHNtYnFhb3hka29mZGJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4NTg2OTYsImV4cCI6MjA5NTQzNDY5Nn0.2UZ3Qem1jDc4SEt-Eipea9L6ZjBjlkSeE8yBdPGt5cI';

function sbInsert(table, row) {
    return fetch(`${SB_URL}/rest/v1/${table}`, {
        method: 'POST',
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(row),
    }).catch(() => {});
}

/* Канальные ссылки: ?ref=код запоминается, визит считается один раз за сессию */
const refParam = new URLSearchParams(window.location.search).get('ref');
if (refParam) localStorage.setItem('sm_ref', refParam);
const getRef = () => localStorage.getItem('sm_ref') || '';

if (!sessionStorage.getItem('sm_visited')) {
    sessionStorage.setItem('sm_visited', '1');
    sbInsert('sm_visits', { ref_code: getRef() });
}

/* ===== КОНТЕНТ ИЗ БАЗЫ (страны и лагеря, редактируются в админке) ===== */
function sbGet(table, order) {
    return fetch(`${SB_URL}/rest/v1/${table}?select=*&visible=eq.true&order=${order}`, {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    }).then(r => (r.ok ? r.json() : null)).catch(() => null);
}

function esc(s) {
    const d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
}

sbGet('sm_countries', 'sort.asc').then(rows => {
    const grid = document.querySelector('.countries__grid');
    if (!rows || !rows.length || !grid) return; // база недоступна — остаётся статичная версия
    grid.innerHTML = rows.map(c => `
        <div class="country-card">
            <div class="country-card__flag">${esc(c.flag)}</div>
            <h3 class="country-card__name">${esc(c.name)}</h3>
            <p class="country-card__info">${esc(c.info)}</p>
            ${c.tag ? `<span class="country-card__tag">${esc(c.tag)}</span>` : ''}
        </div>`).join('');

    // селект «Предпочтительная страна» в форме — те же страны, что на витрине
    const sel = document.getElementById('bookingCountry');
    if (sel) {
        sel.innerHTML = '<option value="" selected>Не определился(-ась)</option>' +
            rows.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');
    }
});

sbGet('sm_camps', 'sort.asc').then(rows => {
    const grid = document.querySelector('.camps__grid');
    if (!rows || !rows.length || !grid) return;
    grid.innerHTML = rows.map(c => `
        <div class="camp-card">
            <div class="camp-card__image">
                <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="400" height="240" fill="${esc(c.color)}"/>
                    <circle cx="320" cy="60" r="30" fill="rgba(255,138,76,0.3)"/>
                    <rect x="40" y="140" width="80" height="60" rx="4" fill="rgba(255,255,255,0.1)"/>
                    <rect x="140" y="120" width="60" height="80" rx="4" fill="rgba(255,255,255,0.08)"/>
                    <path d="M0 200 Q100 170 200 190 Q300 210 400 180 V240 H0Z" fill="rgba(255,255,255,0.05)"/>
                    <text x="200" y="130" text-anchor="middle" fill="rgba(255,255,255,0.35)" font-size="14" font-family="Inter">${esc(c.label)}</text>
                </svg>
            </div>
            <div class="camp-card__body">
                <div class="camp-card__tags">
                    ${c.lang_tag ? `<span class="tag tag--lang">${esc(c.lang_tag)}</span>` : ''}
                    ${c.season_tag ? `<span class="tag tag--season">${esc(c.season_tag)}</span>` : ''}
                </div>
                <h3 class="camp-card__title">${esc(c.title)}</h3>
                <p class="camp-card__text">${esc(c.body)}</p>
                <div class="camp-card__meta">
                    ${c.age ? `<span>🎂 ${esc(c.age)}</span>` : ''}
                    ${c.duration ? `<span>📅 ${esc(c.duration)}</span>` : ''}
                </div>
                <a href="#booking" class="btn btn--primary btn--sm">Забронировать</a>
            </div>
        </div>`).join('');
});

/* ===== HEADER ===== */
const header = document.getElementById('header');
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
const stickyCta = document.getElementById('stickyCta');

window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    if (stickyCta) stickyCta.classList.toggle('visible', window.scrollY > 600);
}, { passive: true });

burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('active');
    burger.classList.toggle('active');
    burger.setAttribute('aria-expanded', isOpen);
});

/* Close mobile nav on outside click */
document.addEventListener('click', e => {
    if (nav.classList.contains('active') && !nav.contains(e.target) && !burger.contains(e.target)) {
        nav.classList.remove('active');
        burger.classList.remove('active');
        burger.setAttribute('aria-expanded', 'false');
    }
});

/* ===== SMOOTH SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            nav.classList.remove('active');
            burger.classList.remove('active');
            burger.setAttribute('aria-expanded', 'false');
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

/* ===== REVIEWS SLIDER ===== */
const reviewsSlider = document.getElementById('reviewsSlider');
const dotsContainer = document.getElementById('reviewsDots');

if (reviewsSlider && dotsContainer) {
    const reviewCards = reviewsSlider.querySelectorAll('.review-card');

    reviewCards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Отзыв ${i + 1}`);
        dot.addEventListener('click', () => {
            reviewCards[i].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        });
        dotsContainer.appendChild(dot);
    });

    reviewsSlider.addEventListener('scroll', () => {
        const scrollLeft = reviewsSlider.scrollLeft;
        const cardWidth = reviewCards[0].offsetWidth + 20;
        const activeIndex = Math.round(scrollLeft / cardWidth);
        dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === activeIndex);
        });
    }, { passive: true });
}

/* ===== BOOKING FORM ===== */
const bookingForm = document.getElementById('bookingForm');

if (bookingForm) {
    bookingForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('bookingName').value;
        const phone = document.getElementById('bookingPhone').value;
        const email = document.getElementById('bookingEmail').value;
        const program = document.getElementById('bookingProgram').value;
        const country = document.getElementById('bookingCountry').value || 'Не определился';

        // Build modal content safely
        const modal = document.getElementById('successModal');
        const modalText = document.getElementById('modalText');
        modalText.textContent = '';

        const strong = document.createElement('strong');
        strong.textContent = name;
        const details = document.createElement('span');
        details.style.cssText = 'color:var(--gray-600);font-size:14px';
        details.textContent = `${program} · ${country}`;

        modalText.appendChild(strong);
        modalText.appendChild(document.createTextNode(', спасибо за заявку!'));
        modalText.appendChild(document.createElement('br'));
        modalText.appendChild(document.createElement('br'));
        modalText.appendChild(details);
        modalText.appendChild(document.createElement('br'));
        modalText.appendChild(document.createElement('br'));
        modalText.appendChild(document.createTextNode('Мы свяжемся с вами в течение 24 часов.'));

        // Заявка в базу (админка) — не блокируем WhatsApp-поток
        sbInsert('sm_leads', { name, phone, email, program, country, ref_code: getRef() });

        // Open WhatsApp with details
        const waText = encodeURIComponent(
            `Здравствуйте! Хочу получить консультацию.\n` +
            `Программа: ${program}\nСтрана: ${country}\n` +
            `Имя: ${name}\nТелефон: ${phone}\nEmail: ${email}`
        );
        window.open(`https://wa.me/70000000000?text=${waText}`, '_blank');

        openModal(modal);
        bookingForm.reset();
    });
}

/* ===== MODAL ===== */
const modalClose = document.getElementById('modalClose');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const modalOk = document.getElementById('modalOk');

let previousFocus = null;

function openModal(modal) {
    if (!modal) return;
    previousFocus = document.activeElement;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    const content = modal.querySelector('.modal__content');
    if (content) content.focus();
}

function closeModal() {
    const modal = document.getElementById('successModal');
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (previousFocus) previousFocus.focus();
}

if (modalClose) modalClose.addEventListener('click', closeModal);
if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
if (modalOk) modalOk.addEventListener('click', closeModal);

/* Focus trap inside modal */
document.addEventListener('keydown', e => {
    const modal = document.getElementById('successModal');
    if (!modal || !modal.classList.contains('active')) return;

    if (e.key === 'Escape') {
        closeModal();
        return;
    }

    if (e.key === 'Tab') {
        const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
            if (document.activeElement === first) {
                e.preventDefault();
                last.focus();
            }
        } else {
            if (document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }
});

/* ===== SCROLL ANIMATIONS ===== */
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.program-card, .country-card, .camp-feature, .camp-card, .process-step, .review-card, .contact-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});
