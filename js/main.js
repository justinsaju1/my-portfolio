const pages = [
    ['index', 'Welcome'],
    ['about', 'About'],
    ['projects', 'Skills & Projects'],
    ['offscreen', 'Off Screen'],
    ['contact', 'Contact']
];
const cur = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
const nav = document.getElementById('nav');
const finePointer = matchMedia('(pointer: fine)').matches;
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pageNo = String(Math.max(0, pages.findIndex(p => p[0] === cur)) + 1).padStart(2, '0');

/* ---------------------------------------------------------------
   Ambient drifting dust field
---------------------------------------------------------------- */
(() => {
    const canvas = document.createElement('canvas');
    canvas.className = 'ambient';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, parts = [];
    const resize = () => {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        w = innerWidth;
        h = innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(90, Math.max(24, Math.round(w * h / 22000)));
        parts = Array.from({ length: count }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 1.3 + .35,
            vx: (Math.random() - .5) * .07,
            vy: -Math.random() * .1 - .015,
            a: Math.random() * .3 + .06,
            orange: Math.random() < .14
        }));
    };
    const frame = () => {
        ctx.clearRect(0, 0, w, h);
        for (const p of parts) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -8) {
                p.y = h + 8;
                p.x = Math.random() * w;
            }
            if (p.x < -8) p.x = w + 8;
            if (p.x > w + 8) p.x = -8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.orange ? `rgba(255,92,0,${p.a})` : `rgba(242,239,233,${p.a * .55})`;
            ctx.fill();
        }
        if (!calmMotion) requestAnimationFrame(frame);
    };
    resize();
    frame();
    let t;
    addEventListener('resize', () => {
        clearTimeout(t);
        t = setTimeout(() => {
            resize();
            if (calmMotion) frame();
        }, 200);
    });
})();

/* ---------------------------------------------------------------
   Nav + full-screen menu
---------------------------------------------------------------- */
if (nav) {
    nav.className = 'nav';
    nav.innerHTML = `<div class="nav-inner">
        <a class="logo" href="index.html">justin<sup>®</sup></a>
        <p class="nav-meta">${pageNo} / 05 <span class="dot"></span> KOCHI, IN</p>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu"><span>Menu</span><i aria-hidden="true"></i></button>
    </div>
    <div class="menu" id="site-menu" aria-hidden="true">
        <div class="menu-head">
            <span class="meta">INDEX / 05 PAGES</span>
            <span class="meta">JUSTIN P SAJU</span>
        </div>
        <ol class="menu-list">
            ${pages.map((p, i) => `<li><a href="${p[0]}.html"${p[0] === cur ? ' class="on" aria-current="page"' : ''} style="--d:${i * 55 + 120}ms"><em>0${i + 1}</em><span>${p[1]}</span><i aria-hidden="true">↗</i></a></li>`).join('')}
        </ol>
        <div class="menu-foot">
            <a href="mailto:justinpsaju01@gmail.com">justinpsaju01@gmail.com</a>
            <span>KOCHI, IN</span>
            <span>© 2026</span>
        </div>
    </div>`;

    const toggle = nav.querySelector('.menu-toggle');
    const toggleLabel = toggle.querySelector('span');
    const menu = nav.querySelector('.menu');
    const mainEl = document.querySelector('main');
    const footerEl = document.querySelector('.footer');
    let menuOpen = false;

    const setMenu = open => {
        menuOpen = open;
        menu.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggleLabel.textContent = open ? 'Close' : 'Menu';
        menu.setAttribute('aria-hidden', String(!open));
        document.body.classList.toggle('menu-open', open);
        if (mainEl) mainEl.inert = open;
        if (footerEl) footerEl.inert = open;
        if (open) menu.querySelector('a')?.focus({ preventScroll: true });
        else toggle.focus({ preventScroll: true });
    };

    toggle.addEventListener('click', () => setMenu(!menuOpen));
    addEventListener('keydown', e => {
        if (e.key === 'Escape' && menuOpen) setMenu(false);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

    const onScroll = () => {
        nav.classList.toggle('scrolled', scrollY > 8);
        const max = document.documentElement.scrollHeight - innerHeight;
        nav.style.setProperty('--progress', max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
}

/* ---------------------------------------------------------------
   Page-to-page cinematic wipe
---------------------------------------------------------------- */
const wipe = document.querySelector('.page-wipe');
document.addEventListener('click', e => {
    const a = e.target.closest('a[href$=".html"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const url = new URL(a.href, location.href);
    e.preventDefault();
    if (url.pathname === location.pathname) {
        scrollTo({ top: 0, behavior: calmMotion ? 'auto' : 'smooth' });
        return;
    }
    const label = wipe?.querySelector('.page-wipe-label');
    const target = pages.find(p => url.pathname.endsWith(p[0] + '.html'));
    if (label && target) label.textContent = target[1];
    if (!wipe || calmMotion) {
        location.href = a.href;
        return;
    }
    wipe.style.animation = 'none';
    wipe.style.transform = 'translateY(-101%)';
    wipe.offsetHeight;
    wipe.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)';
    wipe.style.transform = 'translateY(0)';
    setTimeout(() => location.href = a.href, 520);
});
addEventListener('pageshow', e => {
    if (!e.persisted) return;
    document.body.classList.remove('leaving', 'menu-open', 'dialog-open');
    document.querySelectorAll('.project-dialog[open]').forEach(d => {
        d.classList.remove('show', 'closing');
        d.close();
    });

    const menuEl = document.querySelector('.menu');
    if (menuEl?.classList.contains('open')) {
        menuEl.classList.remove('open');
        menuEl.setAttribute('aria-hidden', 'true');
        const toggleEl = document.querySelector('.menu-toggle');
        if (toggleEl) {
            toggleEl.setAttribute('aria-expanded', 'false');
            const labelEl = toggleEl.querySelector('span');
            if (labelEl) labelEl.textContent = 'Menu';
        }
    }

    const pageMain = document.querySelector('main');
    const pageFooter = document.querySelector('.footer');
    if (pageMain) pageMain.inert = false;
    if (pageFooter) pageFooter.inert = false;

    document.body.style.animation = 'none';
    document.body.style.opacity = '1';
    if (pageMain) {
        pageMain.style.animation = 'none';
        pageMain.style.opacity = '1';
        pageMain.style.transform = 'none';
    }

    if (!wipe) return;
    wipe.style.animation = 'none';
    wipe.style.transition = 'none';
    wipe.style.transform = 'translateY(-101%)';
});

/* ---------------------------------------------------------------
   Custom cursor
---------------------------------------------------------------- */
if (finePointer && !calmMotion) {
    document.body.classList.add('has-cursor');
    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.innerHTML = '<div class="cursor-dot"></div><div class="cursor-ring"></div>';
    document.body.append(cursor);
    const dot = cursor.querySelector('.cursor-dot');
    const ring = cursor.querySelector('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, raf = null;

    const render = () => {
        rx += (mx - rx) * .18;
        ry += (my - ry) * .18;
        ring.style.transform = `translate(${rx}px, ${ry}px)`;
        raf = (Math.abs(mx - rx) > .1 || Math.abs(my - ry) > .1) ? requestAnimationFrame(render) : null;
    };

    addEventListener('pointermove', e => {
        mx = e.clientX;
        my = e.clientY;
        cursor.classList.add('visible');
        dot.style.transform = `translate(${mx}px, ${my}px)`;
        if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });

    document.addEventListener('pointerover', e => {
        const target = e.target.closest('a, button, [data-cursor]');
        const label = target?.dataset.cursor || '';
        cursor.classList.toggle('is-view', label === 'VIEW');
        cursor.classList.toggle('is-drag', label === 'DRAG');
        cursor.classList.toggle('is-link', Boolean(target) && !label);
        ring.dataset.label = label;
    });
}

/* ---------------------------------------------------------------
   Magnetic buttons
---------------------------------------------------------------- */
if (finePointer && !calmMotion) {
    document.querySelectorAll('.btn, .menu-toggle').forEach(el => {
        el.addEventListener('pointermove', e => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left - r.width / 2) / r.width;
            const y = (e.clientY - r.top - r.height / 2) / r.height;
            el.style.transform = `translate(${x * 6}px, ${y * 6}px)`;
        });
        el.addEventListener('pointerleave', () => {
            el.style.transform = '';
        });
    });
}

/* ---------------------------------------------------------------
   Hero name split
---------------------------------------------------------------- */
document.querySelectorAll('.hero-name').forEach(el => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    [...text].forEach((ch, i) => {
        const span = document.createElement('span');
        span.textContent = ch;
        span.style.setProperty('--i', i);
        span.setAttribute('aria-hidden', 'true');
        el.append(span);
    });
});

/* ---------------------------------------------------------------
   Scroll reveals
---------------------------------------------------------------- */
const reveals = document.querySelectorAll('.reveal');
if (calmMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'));
} else {
    reveals.forEach(el => {
        const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
        el.style.setProperty('--d', Math.min(siblings.indexOf(el), 5) * 70 + 'ms');
    });
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
        }
    }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
}

/* ---------------------------------------------------------------
   About chapter index
---------------------------------------------------------------- */
const chapterLinks = [...document.querySelectorAll('.chapter-index a')];
if (chapterLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(chapterLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        chapterLinks.forEach(a => a.classList.remove('active'));
        byId.get(entry.target.id)?.classList.add('active');
    }), { rootMargin: '-25% 0px -60% 0px' });
    document.querySelectorAll('.chapter').forEach(c => io.observe(c));
}

/* ---------------------------------------------------------------
   Skill wall filter
---------------------------------------------------------------- */
const skillButtons = [...document.querySelectorAll('.skill[data-filter]')];
const projectRows = [...document.querySelectorAll('.project-row')];
const filterStatus = document.getElementById('filterStatus');
const filterName = document.getElementById('filterName');
const clearFilterBtn = document.getElementById('clearFilter');
let activeFilter = null;

const resetFilter = () => {
    activeFilter = null;
    skillButtons.forEach(b => b.classList.remove('active'));
    projectRows.forEach(r => r.classList.remove('is-match', 'is-dim'));
    filterStatus?.classList.remove('show');
};

const applyFilter = btn => {
    const filter = btn.dataset.filter;
    if (activeFilter === filter) {
        resetFilter();
        return;
    }
    activeFilter = filter;
    skillButtons.forEach(b => b.classList.toggle('active', b === btn));
    let count = 0;
    projectRows.forEach(row => {
        const match = (row.dataset.skills || '').split(/\s+/).includes(filter);
        row.classList.toggle('is-match', match);
        row.classList.toggle('is-dim', !match);
        if (match) count++;
    });
    filterStatus?.classList.add('show');
    if (filterName) filterName.textContent = `${btn.textContent.trim()} / ${count} PROJECT${count === 1 ? '' : 'S'}`;
};

skillButtons.forEach(btn => btn.addEventListener('click', () => applyFilter(btn)));
clearFilterBtn?.addEventListener('click', resetFilter);

/* Skill readout */
const readout = document.getElementById('skillReadout');
const readoutName = readout?.querySelector('.skill-readout-name');
const readoutDesc = readout?.querySelector('.skill-readout-desc');
const skillInfo = {
    python: 'Automation, AI experiments and backend APIs.',
    c: 'Where it started - problem solving and fundamentals.',
    javascript: 'Interactive interfaces and browser logic.',
    html5: 'Structure, layout and responsive styling.',
    sql: 'Structured data and queries.',
    flask: 'Lightweight Python APIs.',
    streamlit: 'Fast dashboards and data apps.',
    opencv: 'Computer vision and image processing.',
    postgresql: 'Relational storage for real applications.',
    rest: 'Client-server communication over HTTP.',
    vision: 'Making sense of images.',
    fullstack: 'From interface to data and back.'
};

const showSkill = btn => {
    if (!readout || !readoutName || !readoutDesc) return;
    const key = btn.dataset.filter;
    const used = projectRows
        .filter(row => (row.dataset.skills || '').split(/\s+/).includes(key))
        .map(row => row.querySelector('.project-title')?.textContent.trim())
        .filter(Boolean);
    readoutName.textContent = btn.textContent.trim();
    readoutDesc.textContent = `${skillInfo[key] || ''} ${used.length ? `Used in ${used.join(', ')}.` : 'No project tagged yet.'}`.trim();
    readout.classList.remove('flash');
    void readout.offsetWidth;
    readout.classList.add('flash');
};

skillButtons.forEach(btn => {
    btn.addEventListener('pointerenter', () => showSkill(btn));
    btn.addEventListener('focus', () => showSkill(btn));
    btn.addEventListener('click', () => showSkill(btn));
});

/* ---------------------------------------------------------------
   Project hover previews
---------------------------------------------------------------- */
const preview = document.querySelector('.project-preview');
const covers = {
    ai: `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">
        <rect width="260" height="180" fill="#101012"/>
        <g stroke="#ff5c00" fill="none" stroke-width="1.2">
            <path d="M22 30h26M22 30v26M238 30h-26M238 30v26M22 150h26M22 150v-26M238 150h-26M238 150v-26"/>
            <path d="M50 72h58M50 82h44M152 118h58M164 128h46"/>
        </g>
        <g stroke="#f2efe9" fill="none" stroke-width="1.2" opacity=".75">
            <ellipse cx="130" cy="92" rx="33" ry="44"/>
            <path d="M112 87h12M136 87h12M118 107q12 8 24 0"/>
            <path d="M130 48v-9M130 136v9"/>
        </g>
        <text x="130" y="168" fill="#8d8d95" font-family="monospace" font-size="7" text-anchor="middle" letter-spacing="2">FACE / RECOGNITION</text>
    </svg>`,
    roots: `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">
        <rect width="260" height="180" fill="#101012"/>
        <g stroke="#f2efe9" fill="none" stroke-width="1.3" opacity=".8">
            <path d="M70 98 130 48l60 50v48H70z"/>
            <path d="M118 146v-28h24v28"/>
            <path d="M70 98h120"/>
        </g>
        <g stroke="#ff5c00" stroke-width="1.2">
            <path d="M40 40h20M40 40v20M220 40h-20M220 40v20M40 140h20M40 140v-20M220 140h-20M220 140v-20"/>
            <path d="M46 118h28M46 126h18"/>
        </g>
        <text x="130" y="168" fill="#8d8d95" font-family="monospace" font-size="7" text-anchor="middle" letter-spacing="2">HOME / SERVICES</text>
    </svg>`,
    scrapbook: `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">
        <rect width="260" height="180" fill="#101012"/>
        <g transform="rotate(-8 130 90)" fill="none" stroke="#f2efe9" stroke-width="1.1" opacity=".6">
            <rect x="74" y="42" width="118" height="88"/>
        </g>
        <g transform="rotate(5 130 90)" fill="none" stroke="#ff5c00" stroke-width="1.1">
            <rect x="72" y="50" width="118" height="88"/>
        </g>
        <g transform="rotate(-2 130 90)" fill="#101012" stroke="#f2efe9" stroke-width="1.2">
            <rect x="64" y="56" width="118" height="88"/>
            <path d="M78 78h58M78 90h44M78 102h64" stroke="#8d8d95" stroke-width="1"/>
            <circle cx="158" cy="116" r="8" fill="none" stroke="#ff5c00"/>
        </g>
        <text x="130" y="168" fill="#8d8d95" font-family="monospace" font-size="7" text-anchor="middle" letter-spacing="2">SCRAPBOOK / LIVE</text>
    </svg>`
};

if (preview && finePointer && !calmMotion) {
    document.querySelectorAll('.project-trigger').forEach(btn => {
        btn.addEventListener('pointerenter', () => {
            preview.innerHTML = covers[btn.dataset.preview] || '';
            preview.classList.add('show');
        });
        btn.addEventListener('pointerleave', () => preview.classList.remove('show'));
        btn.addEventListener('pointermove', e => {
            preview.style.left = `${e.clientX}px`;
            preview.style.top = `${e.clientY}px`;
        });
    });
}

/* ---------------------------------------------------------------
   Project detail dialogs
---------------------------------------------------------------- */
const closeDialog = dialog => {
    dialog.classList.remove('show');
    dialog.classList.add('closing');
    setTimeout(() => {
        dialog.close();
        dialog.classList.remove('closing');
        document.body.classList.remove('dialog-open');
    }, calmMotion ? 60 : 700);
};

document.querySelectorAll('[data-dialog]').forEach(btn => {
    btn.addEventListener('click', e => {
        const dialog = document.getElementById(btn.dataset.dialog);
        if (!dialog) return;
        const rect = btn.getBoundingClientRect();
        const x = e.clientX || rect.left + rect.width / 2;
        const y = e.clientY || rect.top + rect.height / 2;
        dialog.style.setProperty('--bx', `${x}px`);
        dialog.style.setProperty('--by', `${y}px`);
        const visual = dialog.querySelector('.dialog-visual');
        if (visual) visual.innerHTML = covers[visual.dataset.visual] || '';
        dialog.showModal();
        document.body.classList.add('dialog-open');
        requestAnimationFrame(() => dialog.classList.add('show'));
        dialog.querySelector('.dialog-close')?.focus({ preventScroll: true });
    });
});

document.querySelectorAll('.project-dialog').forEach(dialog => {
    dialog.querySelector('[data-close]')?.addEventListener('click', () => closeDialog(dialog));
    dialog.addEventListener('click', e => {
        if (e.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('cancel', e => {
        e.preventDefault();
        closeDialog(dialog);
    });
});

/* ---------------------------------------------------------------
   Copy email
---------------------------------------------------------------- */
document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
        const text = btn.dataset.copy;
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.append(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
        }
        const feedback = btn.parentElement.querySelector('.copy-feedback');
        if (feedback) {
            feedback.classList.add('show');
            setTimeout(() => feedback.classList.remove('show'), 1800);
        }
    });
});

/* ---------------------------------------------------------------
   Education transformation slider
---------------------------------------------------------------- */
document.querySelectorAll('.edu-compare').forEach(compare => {
    const range = compare.querySelector('.edu-range');
    if (!range) return;
    const set = () => compare.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', set);
    set();
});
