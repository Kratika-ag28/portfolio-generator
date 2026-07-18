/**
 * preview.js
 * Reads saved portfolio data from LocalStorage and renders a
 * complete, responsive portfolio page inside #portfolioOutput.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Theme ── */
  const themeBtn = document.getElementById('pv-theme');
  applySavedTheme();
  const syncThemeBtn = () => {
    const t = document.documentElement.getAttribute('data-theme');
    if (themeBtn) themeBtn.innerHTML = t === 'dark'
      ? '<i class="bi bi-sun-fill"></i>'
      : '<i class="bi bi-moon-fill"></i>';
  };
  syncThemeBtn();
  themeBtn?.addEventListener('click', () => { toggleTheme(themeBtn); });

  /* ── Toast ── */
  const pvToastEl  = document.getElementById('pvToast');
  const pvToastMsg = document.getElementById('pvToastMsg');
  function showToast(msg, type = 'success') {
    if (!pvToastEl) return;
    pvToastMsg.textContent = msg;
    pvToastEl.className = `toast align-items-center border-0 text-bg-${type}`;
    bootstrap.Toast.getOrCreateInstance(pvToastEl, { delay: 2800 }).show();
  }

  /* ── Load Data ── */
  const data = loadPortfolioData();
  const output = document.getElementById('portfolioOutput');

  if (!data || !data.personal || !data.personal.fullName) {
    document.getElementById('noDataMsg')?.style.removeProperty('display');
    return;
  }
  document.getElementById('noDataMsg')?.remove();

  /* ────────────────────────────────────────────────
     UTILITY HELPERS
  ──────────────────────────────────────────────── */
  const esc = (str) => String(str || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');

  const nl2br = (str) => esc(str).replace(/\n/g,'<br>');

  const safeLink = (url) => {
    if (!url) return '';
    try { const u = new URL(url); return ['http:','https:'].includes(u.protocol) ? url : ''; }
    catch { return ''; }
  };

  /* ────────────────────────────────────────────────
     BUILD SECTIONS
  ──────────────────────────────────────────────── */

  /** NAVBAR **/
  function buildNav(p) {
    const navLinks = [
      ['#pf-about','About'],
      ['#pf-skills','Skills'],
      ['#pf-education','Education'],
      ['#pf-projects','Projects'],
      ['#pf-experience','Experience'],
      ['#pf-achievements','Achievements'],
      ['#pf-contact','Contact'],
    ];
    return `
      <nav id="pf-nav" class="navbar navbar-expand-lg d-print-none">
        <div class="container">
          <a class="navbar-brand fw-bold text-primary" href="#pf-hero">
            <i class="bi bi-person-circle me-1"></i>${esc(p.fullName)}
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#pfNavMenu">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="pfNavMenu">
            <ul class="navbar-nav ms-auto gap-1">
              ${navLinks.map(([href,label]) => `
                <li class="nav-item">
                  <a class="nav-link pf-nav-link" href="${href}">${label}</a>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      </nav>
    `;
  }

  /** HERO **/
  function buildHero(p, social) {
    const photoHtml = p.photo
      ? `<img src="${esc(p.photo)}" alt="${esc(p.fullName)}" class="pf-avatar" />`
      : `<div class="pf-avatar-placeholder"><i class="bi bi-person-fill"></i></div>`;

    const socialLinks = [
      { href: social.github,   icon: 'bi-github',     label: 'GitHub' },
      { href: social.linkedin, icon: 'bi-linkedin',   label: 'LinkedIn' },
      { href: social.website,  icon: 'bi-globe',      label: 'Website' },
      { href: social.twitter,  icon: 'bi-twitter-x',  label: 'Twitter' },
    ].filter(s => safeLink(s.href));

    const contactPills = [
      p.email    ? `<a href="mailto:${esc(p.email)}" class="btn btn-sm btn-outline-primary me-2 mb-2"><i class="bi bi-envelope me-1"></i>${esc(p.email)}</a>` : '',
      p.phone    ? `<span class="btn btn-sm btn-outline-secondary me-2 mb-2 pe-none"><i class="bi bi-phone me-1"></i>${esc(p.phone)}</span>` : '',
      p.location ? `<span class="btn btn-sm btn-outline-secondary me-2 mb-2 pe-none"><i class="bi bi-geo-alt me-1"></i>${esc(p.location)}</span>` : '',
    ].filter(Boolean).join('');

    return `
      <section class="pf-hero" id="pf-hero">
        <div class="container">
          ${photoHtml}
          <h1 class="pf-name">${esc(p.fullName)}</h1>
          ${p.profession ? `<p class="pf-profession">${esc(p.profession)}</p>` : ''}
          ${p.bio ? `<p class="pf-bio">${nl2br(p.bio)}</p>` : ''}
          ${contactPills ? `<div class="mb-3">${contactPills}</div>` : ''}
          ${socialLinks.length ? `
            <div class="pf-social">
              ${socialLinks.map(s => `<a href="${esc(s.href)}" target="_blank" rel="noopener" title="${s.label}"><i class="bi ${s.icon}"></i></a>`).join('')}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /** ABOUT **/
  function buildAbout(p) {
    if (!p.bio && !p.email && !p.phone && !p.location) return '';
    return `
      <section class="pf-section" id="pf-about">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-person-fill"></i></div>
          <h2 class="pf-section-title">About Me</h2>
          <div class="pf-section-line"></div>
          <div class="row">
            <div class="col-lg-8">
              ${p.bio ? `<p style="color:var(--pg-muted); line-height:1.8">${nl2br(p.bio)}</p>` : ''}
            </div>
            <div class="col-lg-4">
              ${p.email    ? buildContactItem('bi-envelope-fill', 'Email', `<a href="mailto:${esc(p.email)}" class="pf-contact-link">${esc(p.email)}</a>`) : ''}
              ${p.phone    ? buildContactItem('bi-phone-fill', 'Phone', esc(p.phone)) : ''}
              ${p.location ? buildContactItem('bi-geo-alt-fill', 'Location', esc(p.location)) : ''}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function buildContactItem(icon, label, valueHtml) {
    return `
      <div class="pf-contact-item">
        <div class="pf-contact-icon"><i class="bi ${icon}"></i></div>
        <div>
          <div style="font-size:0.7rem;color:var(--pg-muted);text-transform:uppercase;letter-spacing:.06em">${label}</div>
          <div>${valueHtml}</div>
        </div>
      </div>
    `;
  }

  /** SKILLS **/
  function buildSkills(skills) {
    if (!skills || !skills.length) return '';
    const chips = skills.map(s => `<span class="pf-skill-chip">${esc(s)}</span>`).join('');
    return `
      <section class="pf-section pf-section bg-alt" id="pf-skills">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-lightning-fill"></i></div>
          <h2 class="pf-section-title">Skills</h2>
          <div class="pf-section-line"></div>
          <div>${chips}</div>
        </div>
      </section>
    `;
  }

  /** EDUCATION **/
  function buildEducation(education) {
    if (!education || !education.length) return '';
    const valid = education.filter(e => e.degree || e.college);
    if (!valid.length) return '';
    const cards = valid.map(e => `
      <div class="col-md-6">
        <div class="pf-card">
          <div class="pf-section-icon mb-2"><i class="bi bi-mortarboard-fill"></i></div>
          ${e.degree  ? `<div class="pf-card-title">${esc(e.degree)}</div>` : ''}
          ${e.college ? `<div class="pf-card-subtitle mt-1">${esc(e.college)}</div>` : ''}
          <div class="pf-card-meta mt-1 d-flex flex-wrap gap-2">
            ${(e.start || e.end) ? `<span><i class="bi bi-calendar3 me-1"></i>${[e.start,e.end].filter(Boolean).join(' – ')}</span>` : ''}
            ${e.cgpa ? `<span><i class="bi bi-star-fill me-1 text-warning"></i>${esc(e.cgpa)}</span>` : ''}
          </div>
        </div>
      </div>
    `).join('');
    return `
      <section class="pf-section" id="pf-education">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-mortarboard-fill"></i></div>
          <h2 class="pf-section-title">Education</h2>
          <div class="pf-section-line"></div>
          <div class="row g-4">${cards}</div>
        </div>
      </section>
    `;
  }

  /** PROJECTS **/
  function buildProjects(projects) {
    if (!projects || !projects.length) return '';
    const valid = projects.filter(p => p.title);
    if (!valid.length) return '';
    const cards = valid.map(p => {
      const techHtml = p.tech
        ? p.tech.split(',').map(t => `<span class="tech-tag">${esc(t.trim())}</span>`).join('')
        : '';
      const ghLink  = safeLink(p.github) ? `<a href="${esc(p.github)}" target="_blank" rel="noopener"><i class="bi bi-github me-1"></i>GitHub</a>` : '';
      const demoLink = safeLink(p.demo)  ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right me-1"></i>Live Demo</a>` : '';
      return `
        <div class="col-md-6 col-lg-4">
          <div class="pf-card">
            <div class="pf-section-icon mb-2"><i class="bi bi-code-slash"></i></div>
            <div class="pf-card-title">${esc(p.title)}</div>
            ${p.desc ? `<div class="pf-card-body">${nl2br(p.desc)}</div>` : ''}
            ${techHtml ? `<div class="mt-2">${techHtml}</div>` : ''}
            ${(ghLink || demoLink) ? `<div class="pf-project-actions">${ghLink}${demoLink}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');
    return `
      <section class="pf-section bg-alt" id="pf-projects">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-kanban-fill"></i></div>
          <h2 class="pf-section-title">Projects</h2>
          <div class="pf-section-line"></div>
          <div class="row g-4">${cards}</div>
        </div>
      </section>
    `;
  }

  /** EXPERIENCE **/
  function buildExperience(experience) {
    if (!experience || !experience.length) return '';
    const valid = experience.filter(e => e.title || e.company);
    if (!valid.length) return '';
    const items = valid.map(e => `
      <div class="pf-timeline-item">
        <div class="pf-timeline-dot"></div>
        <div class="pf-timeline-content">
          <div class="pf-card-title">${esc(e.title)}</div>
          <div class="pf-card-subtitle">${esc(e.company)}</div>
          <div class="pf-card-meta d-flex flex-wrap gap-3 my-1">
            ${(e.start || e.end) ? `<span><i class="bi bi-calendar3 me-1"></i>${[e.start,e.end].filter(Boolean).join(' – ')}</span>` : ''}
            ${e.loc ? `<span><i class="bi bi-geo-alt me-1"></i>${esc(e.loc)}</span>` : ''}
          </div>
          ${e.desc ? `<p class="pf-card-body mb-0">${nl2br(e.desc)}</p>` : ''}
        </div>
      </div>
    `).join('');
    return `
      <section class="pf-section" id="pf-experience">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-briefcase-fill"></i></div>
          <h2 class="pf-section-title">Experience</h2>
          <div class="pf-section-line"></div>
          <div class="pf-timeline">${items}</div>
        </div>
      </section>
    `;
  }

  /** ACHIEVEMENTS **/
  function buildAchievements(achievements) {
    if (!achievements || !achievements.length) return '';
    const items = achievements.filter(Boolean).map(a => `
      <div class="pf-list-item">
        <div class="pf-list-icon"><i class="bi bi-trophy-fill"></i></div>
        <span style="color:var(--pg-text)">${esc(a)}</span>
      </div>
    `).join('');
    if (!items) return '';
    return `
      <section class="pf-section bg-alt" id="pf-achievements">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-trophy-fill"></i></div>
          <h2 class="pf-section-title">Achievements</h2>
          <div class="pf-section-line"></div>
          <div class="col-lg-8">${items}</div>
        </div>
      </section>
    `;
  }

  /** CERTIFICATES **/
  function buildCertificates(certificates) {
    if (!certificates || !certificates.length) return '';
    const valid = certificates.filter(c => c.name);
    if (!valid.length) return '';
    const cards = valid.map(c => `
      <div class="col-sm-6 col-lg-4">
        <div class="pf-card">
          <div class="pf-section-icon mb-2"><i class="bi bi-patch-check-fill"></i></div>
          <div class="pf-card-title">${esc(c.name)}</div>
          ${c.issuer ? `<div class="pf-card-subtitle mt-1">${esc(c.issuer)}</div>` : ''}
          ${c.year   ? `<div class="pf-card-meta mt-1"><i class="bi bi-calendar3 me-1"></i>${esc(c.year)}</div>` : ''}
          ${safeLink(c.link) ? `<a href="${esc(c.link)}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-primary mt-2">View Certificate <i class="bi bi-arrow-right ms-1"></i></a>` : ''}
        </div>
      </div>
    `).join('');
    return `
      <section class="pf-section" id="pf-certificates">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-patch-check-fill"></i></div>
          <h2 class="pf-section-title">Certificates</h2>
          <div class="pf-section-line"></div>
          <div class="row g-4">${cards}</div>
        </div>
      </section>
    `;
  }

  /** LANGUAGES & INTERESTS **/
  function buildLanguagesInterests(languages, interests) {
    const hasLang = languages && languages.length;
    const hasInt  = interests && interests.length;
    if (!hasLang && !hasInt) return '';

    const langHtml = hasLang ? `
      <div class="col-md-6">
        <div class="pf-section-icon"><i class="bi bi-translate"></i></div>
        <h3 style="font-size:1.1rem;font-weight:700;margin:0.5rem 0 0.75rem">Languages</h3>
        ${languages.filter(l => l.name).map(l => `
          <div class="pf-list-item">
            <div class="pf-list-icon"><i class="bi bi-globe"></i></div>
            <div>
              <div style="font-weight:600;font-size:0.88rem">${esc(l.name)}</div>
              ${l.level ? `<div class="pf-card-meta">${esc(l.level)}</div>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    ` : '';

    const intHtml = hasInt ? `
      <div class="col-md-6">
        <div class="pf-section-icon"><i class="bi bi-heart-fill"></i></div>
        <h3 style="font-size:1.1rem;font-weight:700;margin:0.5rem 0 0.75rem">Interests</h3>
        <div class="d-flex flex-wrap gap-2 mt-2">
          ${interests.filter(Boolean).map(i => `<span class="pf-skill-chip">${esc(i)}</span>`).join('')}
        </div>
      </div>
    ` : '';

    return `
      <section class="pf-section bg-alt" id="pf-more">
        <div class="container">
          <div class="row g-4">${langHtml}${intHtml}</div>
        </div>
      </section>
    `;
  }

  /** CONTACT **/
  function buildContact(p, social) {
    const items = [
      p.email    ? { icon:'bi-envelope-fill',   label:'Email',    value:`<a href="mailto:${esc(p.email)}" class="pf-contact-link">${esc(p.email)}</a>` } : null,
      p.phone    ? { icon:'bi-phone-fill',       label:'Phone',    value: esc(p.phone) } : null,
      p.location ? { icon:'bi-geo-alt-fill',     label:'Location', value: esc(p.location) } : null,
      safeLink(social.github)   ? { icon:'bi-github',     label:'GitHub',    value:`<a href="${esc(social.github)}" target="_blank" class="pf-contact-link">${esc(social.github)}</a>` } : null,
      safeLink(social.linkedin) ? { icon:'bi-linkedin',   label:'LinkedIn',  value:`<a href="${esc(social.linkedin)}" target="_blank" class="pf-contact-link">${esc(social.linkedin)}</a>` } : null,
      safeLink(social.website)  ? { icon:'bi-globe',      label:'Website',   value:`<a href="${esc(social.website)}" target="_blank" class="pf-contact-link">${esc(social.website)}</a>` } : null,
      safeLink(social.twitter)  ? { icon:'bi-twitter-x',  label:'Twitter',   value:`<a href="${esc(social.twitter)}" target="_blank" class="pf-contact-link">${esc(social.twitter)}</a>` } : null,
    ].filter(Boolean);

    if (!items.length) return '';

    return `
      <section class="pf-section" id="pf-contact">
        <div class="container">
          <div class="pf-section-icon"><i class="bi bi-envelope-fill"></i></div>
          <h2 class="pf-section-title">Contact</h2>
          <div class="pf-section-line"></div>
          <div class="row">
            <div class="col-lg-6">
              ${items.map(item => `
                <div class="pf-contact-item">
                  <div class="pf-contact-icon"><i class="bi ${item.icon}"></i></div>
                  <div>
                    <div style="font-size:0.7rem;color:var(--pg-muted);text-transform:uppercase;letter-spacing:.06em">${item.label}</div>
                    <div>${item.value}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /** FOOTER **/
  function buildFooter(p) {
    return `
      <footer id="pf-footer">
        <div class="container">
          <p class="mb-1 fw-semibold" style="color:var(--pg-text)">${esc(p.fullName)}</p>
          ${p.profession ? `<p class="mb-2" style="color:var(--pg-primary)">${esc(p.profession)}</p>` : ''}
          <p class="mb-0 opacity-75">Built with <i class="bi bi-layers-fill text-primary"></i> <strong>PortfolioGen</strong></p>
        </div>
      </footer>
    `;
  }

  /* ────────────────────────────────────────────────
     RENDER FULL PORTFOLIO
  ──────────────────────────────────────────────── */
  function renderPortfolio() {
    const p   = data.personal    || {};
    const s   = data.social      || {};
    const sk  = data.skills      || [];
    const edu = data.education   || [];
    const pr  = data.projects    || [];
    const exp = data.experience  || [];
    const ach = data.achievements|| [];
    const cer = data.certificates|| [];
    const lan = data.languages   || [];
    const int = data.interests   || [];

    const html = [
      buildNav(p),
      buildHero(p, s),
      buildAbout(p),
      buildSkills(sk),
      buildEducation(edu),
      buildProjects(pr),
      buildExperience(exp),
      buildAchievements(ach),
      buildCertificates(cer),
      buildLanguagesInterests(lan, int),
      buildContact(p, s),
      buildFooter(p),
    ].join('');

    output.innerHTML = html;

    // Smooth scroll for portfolio nav
    document.querySelectorAll('.pf-nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Update document title
    if (p.fullName) document.title = `${p.fullName} – Portfolio`;
  }

  renderPortfolio();

  /* ────────────────────────────────────────────────
     TOOLBAR ACTIONS
  ──────────────────────────────────────────────── */

  // Save
  document.getElementById('pv-save')?.addEventListener('click', () => {
    const ok = savePortfolioData(data);
    showToast(ok ? '✓ Portfolio saved to browser storage!' : 'Could not save.', ok ? 'success' : 'danger');
  });

  // Print
  document.getElementById('pv-print')?.addEventListener('click', () => {
    window.print();
  });

  // PDF download (uses browser print dialog → Save as PDF)
  document.getElementById('pv-pdf')?.addEventListener('click', () => {
    showToast('Opening print dialog — choose "Save as PDF" as destination.', 'info');
    setTimeout(() => window.print(), 500);
  });

  // Copy Link (placeholder — works as a local anchor hint)
  document.getElementById('pv-copy')?.addEventListener('click', () => {
    const placeholder = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(placeholder).then(() => {
        showToast('📋 Page URL copied to clipboard!', 'success');
      }).catch(() => {
        showToast('Note: Portfolios are stored locally. Share the file directly.', 'info');
      });
    } else {
      showToast('Note: Portfolios are stored locally. Share the file directly.', 'info');
    }
  });

}); // DOMContentLoaded
