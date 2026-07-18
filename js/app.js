/**
 * app.js
 * Portfolio Generator – Form logic, dynamic fields, live preview, save/load.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Theme ── */
  const themeBtn = document.getElementById('themeSwitcher');
  applySavedTheme();
  if (themeBtn) {
    const t = document.documentElement.getAttribute('data-theme');
    themeBtn.innerHTML = t === 'dark' ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-fill"></i>';
    themeBtn.addEventListener('click', () => toggleTheme(themeBtn));
  }

  /* ── Toast helper ── */
  const toastEl  = document.getElementById('pgToast');
  const toastMsg = document.getElementById('toastMsg');
  function showToast(msg, type = 'success') {
    if (!toastEl) return;
    toastMsg.textContent = msg;
    toastEl.className = `toast align-items-center border-0 text-bg-${type}`;
    bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2500 }).show();
  }

  /* ============================================================
     SKILLS
  ============================================================ */
  let skills = [];

  function renderSkills() {
    const container = document.getElementById('skillsContainer');
    if (!container) return;
    container.innerHTML = '';
    skills.forEach((skill, idx) => {
      const chip = document.createElement('span');
      chip.className = 'skill-chip';
      chip.innerHTML = `${escHtml(skill)} <span class="chip-remove" data-idx="${idx}" title="Remove">×</span>`;
      container.appendChild(chip);
    });
    updateLivePreviewSkills();
  }

  function addSkill(value) {
    const s = value.trim();
    if (s && !skills.includes(s)) {
      skills.push(s);
      renderSkills();
    }
  }

  document.getElementById('addSkillBtn')?.addEventListener('click', () => {
    const input = document.getElementById('skillInput');
    addSkill(input.value);
    input.value = '';
    input.focus();
  });

  document.getElementById('skillInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('addSkillBtn').click();
    }
  });

  document.getElementById('skillsContainer')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('chip-remove')) {
      skills.splice(Number(e.target.dataset.idx), 1);
      renderSkills();
    }
  });

  /* ============================================================
     GENERIC DYNAMIC SECTION BUILDER
  ============================================================ */
  /**
   * Creates a dynamic add-remove section.
   * @param {string}   containerId
   * @param {string}   addBtnId
   * @param {Function} buildFields(idx) → HTML string for the fields inside a .dynamic-item
   */
  function makeDynamicSection(containerId, addBtnId, buildFields) {
    const container = document.getElementById(containerId);
    const addBtn    = document.getElementById(addBtnId);
    if (!container || !addBtn) return;

    function addItem() {
      const idx  = container.querySelectorAll('.dynamic-item').length;
      const div  = document.createElement('div');
      div.className = 'dynamic-item';
      div.innerHTML = `
        <button type="button" class="remove-btn" title="Remove"><i class="bi bi-x-lg"></i></button>
        ${buildFields(idx)}
      `;
      container.appendChild(div);
      div.querySelector('.remove-btn').addEventListener('click', () => div.remove());
    }

    addBtn.addEventListener('click', addItem);
  }

  /* ── Education ── */
  makeDynamicSection('educationContainer', 'addEducationBtn', (i) => `
    <div class="row g-2">
      <div class="col-md-6">
        <label class="form-label small">Degree</label>
        <input type="text" class="form-control form-control-sm edu-degree" placeholder="e.g. B.Tech Computer Science" />
      </div>
      <div class="col-md-6">
        <label class="form-label small">College / University</label>
        <input type="text" class="form-control form-control-sm edu-college" placeholder="e.g. MIT" />
      </div>
      <div class="col-md-4">
        <label class="form-label small">Start Year</label>
        <input type="text" class="form-control form-control-sm edu-start" placeholder="2020" />
      </div>
      <div class="col-md-4">
        <label class="form-label small">End Year</label>
        <input type="text" class="form-control form-control-sm edu-end" placeholder="2024" />
      </div>
      <div class="col-md-4">
        <label class="form-label small">CGPA / %</label>
        <input type="text" class="form-control form-control-sm edu-cgpa" placeholder="9.0" />
      </div>
    </div>
  `);

  /* ── Projects ── */
  makeDynamicSection('projectsContainer', 'addProjectBtn', (i) => `
    <div class="row g-2">
      <div class="col-12">
        <label class="form-label small">Project Title</label>
        <input type="text" class="form-control form-control-sm proj-title" placeholder="My Awesome Project" />
      </div>
      <div class="col-12">
        <label class="form-label small">Description</label>
        <textarea class="form-control form-control-sm proj-desc" rows="2" placeholder="What does this project do?"></textarea>
      </div>
      <div class="col-12">
        <label class="form-label small">Technologies Used</label>
        <input type="text" class="form-control form-control-sm proj-tech" placeholder="React, Node.js, MongoDB (comma-separated)" />
      </div>
      <div class="col-md-6">
        <label class="form-label small">GitHub Link</label>
        <input type="url" class="form-control form-control-sm proj-github" placeholder="https://github.com/..." />
      </div>
      <div class="col-md-6">
        <label class="form-label small">Live Demo Link</label>
        <input type="url" class="form-control form-control-sm proj-demo" placeholder="https://..." />
      </div>
    </div>
  `);

  /* ── Experience ── */
  makeDynamicSection('experienceContainer', 'addExperienceBtn', (i) => `
    <div class="row g-2">
      <div class="col-md-6">
        <label class="form-label small">Job Title</label>
        <input type="text" class="form-control form-control-sm exp-title" placeholder="Software Engineer" />
      </div>
      <div class="col-md-6">
        <label class="form-label small">Company</label>
        <input type="text" class="form-control form-control-sm exp-company" placeholder="Acme Corp" />
      </div>
      <div class="col-md-4">
        <label class="form-label small">Start</label>
        <input type="text" class="form-control form-control-sm exp-start" placeholder="Jan 2022" />
      </div>
      <div class="col-md-4">
        <label class="form-label small">End</label>
        <input type="text" class="form-control form-control-sm exp-end" placeholder="Present" />
      </div>
      <div class="col-md-4">
        <label class="form-label small">Location</label>
        <input type="text" class="form-control form-control-sm exp-loc" placeholder="Remote / City" />
      </div>
      <div class="col-12">
        <label class="form-label small">Description</label>
        <textarea class="form-control form-control-sm exp-desc" rows="2" placeholder="Key responsibilities and achievements..."></textarea>
      </div>
    </div>
  `);

  /* ── Achievements ── */
  makeDynamicSection('achievementsContainer', 'addAchievementBtn', (i) => `
    <div class="row g-2">
      <div class="col-12">
        <label class="form-label small">Achievement</label>
        <input type="text" class="form-control form-control-sm ach-title" placeholder="e.g. Won 1st place at National Hackathon 2023" />
      </div>
    </div>
  `);

  /* ── Certificates ── */
  makeDynamicSection('certificatesContainer', 'addCertificateBtn', (i) => `
    <div class="row g-2">
      <div class="col-md-6">
        <label class="form-label small">Certificate Name</label>
        <input type="text" class="form-control form-control-sm cert-name" placeholder="AWS Certified Developer" />
      </div>
      <div class="col-md-6">
        <label class="form-label small">Issuer</label>
        <input type="text" class="form-control form-control-sm cert-issuer" placeholder="Amazon Web Services" />
      </div>
      <div class="col-md-6">
        <label class="form-label small">Year</label>
        <input type="text" class="form-control form-control-sm cert-year" placeholder="2023" />
      </div>
      <div class="col-md-6">
        <label class="form-label small">Link (optional)</label>
        <input type="url" class="form-control form-control-sm cert-link" placeholder="https://..." />
      </div>
    </div>
  `);

  /* ── Languages ── */
  makeDynamicSection('languagesContainer', 'addLanguageBtn', (i) => `
    <div class="row g-2">
      <div class="col-md-6">
        <label class="form-label small">Language</label>
        <input type="text" class="form-control form-control-sm lang-name" placeholder="English" />
      </div>
      <div class="col-md-6">
        <label class="form-label small">Proficiency</label>
        <select class="form-select form-select-sm lang-level">
          <option value="Native">Native</option>
          <option value="Fluent">Fluent</option>
          <option value="Professional">Professional</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Basic">Basic</option>
        </select>
      </div>
    </div>
  `);

  /* ── Interests ── */
  makeDynamicSection('interestsContainer', 'addInterestBtn', (i) => `
    <div class="row g-2">
      <div class="col-12">
        <label class="form-label small">Interest / Hobby</label>
        <input type="text" class="form-control form-control-sm int-title" placeholder="e.g. Open Source, Photography, Gaming..." />
      </div>
    </div>
  `);

  /* ============================================================
     PHOTO PREVIEW
  ============================================================ */
  const photoInput = document.getElementById('profilePhoto');
  let photoBase64  = '';

  photoInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      photoBase64 = ev.target.result;
      document.getElementById('photoPreview').innerHTML =
        `<img src="${photoBase64}" alt="Profile Photo" />`;
      updateLivePreview();
    };
    reader.readAsDataURL(file);
  });

  /* ============================================================
     LIVE PREVIEW (right sidebar)
  ============================================================ */
  function updateLivePreview() {
    const name       = document.getElementById('fullName')?.value || 'Your Name';
    const profession = document.getElementById('profession')?.value || 'Your Profession';
    const bio        = document.getElementById('bio')?.value || 'Your bio will appear here...';
    const email      = document.getElementById('email')?.value || '';
    const phone      = document.getElementById('phone')?.value || '';
    const location   = document.getElementById('location')?.value || '';

    document.getElementById('lp-name').textContent       = name;
    document.getElementById('lp-profession').textContent = profession;
    document.getElementById('lp-bio').textContent        = bio;

    const contactParts = [email, phone, location].filter(Boolean);
    document.getElementById('lp-contact').textContent = contactParts.join(' · ') || '—';

    const avatar = document.getElementById('lp-avatar');
    if (photoBase64) {
      avatar.innerHTML = `<img src="${photoBase64}" alt="Avatar" />`;
    } else {
      avatar.innerHTML = `<i class="bi bi-person-fill"></i>`;
    }
  }

  function updateLivePreviewSkills() {
    const container = document.getElementById('lp-skills');
    if (!container) return;
    container.innerHTML = skills.slice(0, 6).map(s =>
      `<span class="lp-skill-chip">${escHtml(s)}</span>`
    ).join('');
    if (skills.length > 6) {
      container.innerHTML += `<span class="lp-skill-chip">+${skills.length - 6}</span>`;
    }
  }

  // Attach live preview listeners
  ['fullName','profession','bio','email','phone','location'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateLivePreview);
  });

  /* ============================================================
     COLLECT ALL FORM DATA
  ============================================================ */
  function collectFormData() {
    // Education
    const education = [];
    document.querySelectorAll('#educationContainer .dynamic-item').forEach(item => {
      education.push({
        degree:  item.querySelector('.edu-degree')?.value  || '',
        college: item.querySelector('.edu-college')?.value || '',
        start:   item.querySelector('.edu-start')?.value   || '',
        end:     item.querySelector('.edu-end')?.value     || '',
        cgpa:    item.querySelector('.edu-cgpa')?.value    || '',
      });
    });

    // Projects
    const projects = [];
    document.querySelectorAll('#projectsContainer .dynamic-item').forEach(item => {
      projects.push({
        title:  item.querySelector('.proj-title')?.value  || '',
        desc:   item.querySelector('.proj-desc')?.value   || '',
        tech:   item.querySelector('.proj-tech')?.value   || '',
        github: item.querySelector('.proj-github')?.value || '',
        demo:   item.querySelector('.proj-demo')?.value   || '',
      });
    });

    // Experience
    const experience = [];
    document.querySelectorAll('#experienceContainer .dynamic-item').forEach(item => {
      experience.push({
        title:   item.querySelector('.exp-title')?.value   || '',
        company: item.querySelector('.exp-company')?.value || '',
        start:   item.querySelector('.exp-start')?.value   || '',
        end:     item.querySelector('.exp-end')?.value     || '',
        loc:     item.querySelector('.exp-loc')?.value     || '',
        desc:    item.querySelector('.exp-desc')?.value    || '',
      });
    });

    // Achievements
    const achievements = [];
    document.querySelectorAll('#achievementsContainer .dynamic-item').forEach(item => {
      const v = item.querySelector('.ach-title')?.value || '';
      if (v) achievements.push(v);
    });

    // Certificates
    const certificates = [];
    document.querySelectorAll('#certificatesContainer .dynamic-item').forEach(item => {
      certificates.push({
        name:   item.querySelector('.cert-name')?.value   || '',
        issuer: item.querySelector('.cert-issuer')?.value || '',
        year:   item.querySelector('.cert-year')?.value   || '',
        link:   item.querySelector('.cert-link')?.value   || '',
      });
    });

    // Languages
    const languages = [];
    document.querySelectorAll('#languagesContainer .dynamic-item').forEach(item => {
      const n = item.querySelector('.lang-name')?.value  || '';
      const l = item.querySelector('.lang-level')?.value || '';
      if (n) languages.push({ name: n, level: l });
    });

    // Interests
    const interests = [];
    document.querySelectorAll('#interestsContainer .dynamic-item').forEach(item => {
      const v = item.querySelector('.int-title')?.value || '';
      if (v) interests.push(v);
    });

    return {
      personal: {
        fullName:   document.getElementById('fullName')?.value   || '',
        profession: document.getElementById('profession')?.value || '',
        bio:        document.getElementById('bio')?.value        || '',
        email:      document.getElementById('email')?.value      || '',
        phone:      document.getElementById('phone')?.value      || '',
        location:   document.getElementById('location')?.value   || '',
        photo:      photoBase64,
      },
      social: {
        github:   document.getElementById('github')?.value   || '',
        linkedin: document.getElementById('linkedin')?.value || '',
        website:  document.getElementById('website')?.value  || '',
        twitter:  document.getElementById('twitter')?.value  || '',
      },
      skills,
      education,
      projects,
      experience,
      achievements,
      certificates,
      languages,
      interests,
    };
  }

  /* ============================================================
     POPULATE FORM FROM SAVED DATA
  ============================================================ */
  function populateForm(data) {
    if (!data) return;
    const p = data.personal || {};
    const s = data.social   || {};

    // Personal
    ['fullName','profession','bio','email','phone','location'].forEach(id => {
      const el = document.getElementById(id);
      if (el && p[id]) el.value = p[id];
    });
    if (p.photo) {
      photoBase64 = p.photo;
      document.getElementById('photoPreview').innerHTML =
        `<img src="${p.photo}" alt="Profile Photo" />`;
    }

    // Social
    ['github','linkedin','website','twitter'].forEach(id => {
      const el = document.getElementById(id);
      if (el && s[id]) el.value = s[id];
    });

    // Skills
    skills = data.skills || [];
    renderSkills();

    // Dynamic sections
    function refillSection(containerId, items, addBtnId, fillFn) {
      const container = document.getElementById(containerId);
      const addBtn    = document.getElementById(addBtnId);
      if (!container || !addBtn || !Array.isArray(items)) return;
      items.forEach(() => addBtn.click());
      const rows = container.querySelectorAll('.dynamic-item');
      rows.forEach((row, i) => fillFn(row, items[i] || {}));
    }

    refillSection('educationContainer', data.education || [], 'addEducationBtn', (row, d) => {
      row.querySelector('.edu-degree').value  = d.degree  || '';
      row.querySelector('.edu-college').value = d.college || '';
      row.querySelector('.edu-start').value   = d.start   || '';
      row.querySelector('.edu-end').value     = d.end     || '';
      row.querySelector('.edu-cgpa').value    = d.cgpa    || '';
    });

    refillSection('projectsContainer', data.projects || [], 'addProjectBtn', (row, d) => {
      row.querySelector('.proj-title').value  = d.title  || '';
      row.querySelector('.proj-desc').value   = d.desc   || '';
      row.querySelector('.proj-tech').value   = d.tech   || '';
      row.querySelector('.proj-github').value = d.github || '';
      row.querySelector('.proj-demo').value   = d.demo   || '';
    });

    refillSection('experienceContainer', data.experience || [], 'addExperienceBtn', (row, d) => {
      row.querySelector('.exp-title').value   = d.title   || '';
      row.querySelector('.exp-company').value = d.company || '';
      row.querySelector('.exp-start').value   = d.start   || '';
      row.querySelector('.exp-end').value     = d.end     || '';
      row.querySelector('.exp-loc').value     = d.loc     || '';
      row.querySelector('.exp-desc').value    = d.desc    || '';
    });

    refillSection('achievementsContainer', data.achievements || [], 'addAchievementBtn', (row, d) => {
      row.querySelector('.ach-title').value = typeof d === 'string' ? d : '';
    });

    refillSection('certificatesContainer', data.certificates || [], 'addCertificateBtn', (row, d) => {
      row.querySelector('.cert-name').value   = d.name   || '';
      row.querySelector('.cert-issuer').value = d.issuer || '';
      row.querySelector('.cert-year').value   = d.year   || '';
      row.querySelector('.cert-link').value   = d.link   || '';
    });

    refillSection('languagesContainer', data.languages || [], 'addLanguageBtn', (row, d) => {
      row.querySelector('.lang-name').value  = d.name  || '';
      row.querySelector('.lang-level').value = d.level || 'Fluent';
    });

    refillSection('interestsContainer', data.interests || [], 'addInterestBtn', (row, d) => {
      row.querySelector('.int-title').value = typeof d === 'string' ? d : '';
    });

    updateLivePreview();
  }

  /* ============================================================
     SAVE & GENERATE
  ============================================================ */
  function saveAndNavigate() {
    const data = collectFormData();
    if (!data.personal.fullName) {
      showToast('Please enter at least your Full Name.', 'warning');
      document.getElementById('fullName')?.focus();
      return;
    }
    savePortfolioData(data);
    window.location.href = 'preview.html';
  }

  // Generate buttons
  document.getElementById('generateBtn')?.addEventListener('click', saveAndNavigate);
  document.getElementById('generateBtn2')?.addEventListener('click', saveAndNavigate);
  document.getElementById('fabGenerate')?.addEventListener('click', saveAndNavigate);

  // Form submit
  document.getElementById('portfolioForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveAndNavigate();
  });

  // Save button
  document.getElementById('saveBtn')?.addEventListener('click', () => {
    const ok = savePortfolioData(collectFormData());
    showToast(ok ? '✓ Progress saved!' : 'Could not save. Check browser storage.', ok ? 'success' : 'danger');
  });

  // Clear button
  document.getElementById('clearBtn')?.addEventListener('click', () => {
    if (confirm('Clear all portfolio data? This cannot be undone.')) {
      clearPortfolioData();
      location.reload();
    }
  });

  /* ============================================================
     SIDEBAR ACTIVE LINK ON SCROLL
  ============================================================ */
  const sidebarLinks = document.querySelectorAll('#sidebarNav .nav-link');
  const sections     = document.querySelectorAll('.form-section-block');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) current = '#' + sec.id;
    });
    sidebarLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === current);
    });
  });

  // Click sidebar links smooth scroll
  sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ============================================================
     INITIALISE: LOAD SAVED DATA + SAMPLE DATA
  ============================================================ */
  const saved = loadPortfolioData();
  if (saved) {
    populateForm(saved);
    showToast('Welcome back! Your previous data was loaded.', 'info');
  } else {
    // Pre-fill with sample data for easy testing
    loadSampleData();
  }

  function loadSampleData() {
    document.getElementById('fullName').value   = 'Alex Johnson';
    document.getElementById('profession').value = 'Full Stack Developer';
    document.getElementById('bio').value        = 'Passionate software engineer with 3+ years of experience building scalable web applications. I love open source, clean code and crafting great user experiences.';
    document.getElementById('email').value      = 'alex@example.com';
    document.getElementById('phone').value      = '+1 (555) 123-4567';
    document.getElementById('location').value   = 'San Francisco, CA';
    document.getElementById('github').value     = 'https://github.com/alexjohnson';
    document.getElementById('linkedin').value   = 'https://linkedin.com/in/alexjohnson';
    document.getElementById('website').value    = 'https://alexjohnson.dev';
    document.getElementById('twitter').value    = 'https://twitter.com/alexjohnson';

    ['JavaScript','TypeScript','React','Node.js','Python','MongoDB','PostgreSQL','Docker','AWS','Git'].forEach(addSkill);

    document.getElementById('addEducationBtn').click();
    const eduRow = document.querySelector('#educationContainer .dynamic-item');
    if (eduRow) {
      eduRow.querySelector('.edu-degree').value  = 'B.S. Computer Science';
      eduRow.querySelector('.edu-college').value = 'University of California, Berkeley';
      eduRow.querySelector('.edu-start').value   = '2017';
      eduRow.querySelector('.edu-end').value     = '2021';
      eduRow.querySelector('.edu-cgpa').value    = '3.8 / 4.0';
    }

    document.getElementById('addProjectBtn').click();
    document.getElementById('addProjectBtn').click();
    const projRows = document.querySelectorAll('#projectsContainer .dynamic-item');
    if (projRows[0]) {
      projRows[0].querySelector('.proj-title').value  = 'E-Commerce Platform';
      projRows[0].querySelector('.proj-desc').value   = 'A full-stack e-commerce application with real-time inventory, Stripe payments and an admin dashboard.';
      projRows[0].querySelector('.proj-tech').value   = 'React, Node.js, MongoDB, Stripe, AWS S3';
      projRows[0].querySelector('.proj-github').value = 'https://github.com/alexjohnson/ecommerce';
      projRows[0].querySelector('.proj-demo').value   = 'https://ecommerce-demo.alexjohnson.dev';
    }
    if (projRows[1]) {
      projRows[1].querySelector('.proj-title').value  = 'AI Chat Assistant';
      projRows[1].querySelector('.proj-desc').value   = 'A conversational AI chatbot built on OpenAI GPT-4 with context memory, markdown rendering and voice input.';
      projRows[1].querySelector('.proj-tech').value   = 'Python, FastAPI, React, OpenAI API, Redis';
      projRows[1].querySelector('.proj-github').value = 'https://github.com/alexjohnson/ai-chat';
      projRows[1].querySelector('.proj-demo').value   = 'https://aichat.alexjohnson.dev';
    }

    document.getElementById('addExperienceBtn').click();
    const expRow = document.querySelector('#experienceContainer .dynamic-item');
    if (expRow) {
      expRow.querySelector('.exp-title').value   = 'Software Engineer';
      expRow.querySelector('.exp-company').value = 'TechCorp Inc.';
      expRow.querySelector('.exp-start').value   = 'Jun 2021';
      expRow.querySelector('.exp-end').value     = 'Present';
      expRow.querySelector('.exp-loc').value     = 'San Francisco, CA (Remote)';
      expRow.querySelector('.exp-desc').value    = 'Led development of microservices handling 1M+ daily users. Reduced API response times by 40% through caching and query optimization.';
    }

    document.getElementById('addAchievementBtn').click();
    const achRow = document.querySelector('#achievementsContainer .dynamic-item');
    if (achRow) achRow.querySelector('.ach-title').value = '🏆 1st Place – HackSF 2023 Hackathon (200+ teams)';

    document.getElementById('addCertificateBtn').click();
    const certRow = document.querySelector('#certificatesContainer .dynamic-item');
    if (certRow) {
      certRow.querySelector('.cert-name').value   = 'AWS Certified Solutions Architect';
      certRow.querySelector('.cert-issuer').value = 'Amazon Web Services';
      certRow.querySelector('.cert-year').value   = '2022';
    }

    document.getElementById('addLanguageBtn').click();
    document.getElementById('addLanguageBtn').click();
    const langRows = document.querySelectorAll('#languagesContainer .dynamic-item');
    if (langRows[0]) { langRows[0].querySelector('.lang-name').value = 'English'; langRows[0].querySelector('.lang-level').value = 'Native'; }
    if (langRows[1]) { langRows[1].querySelector('.lang-name').value = 'Spanish'; langRows[1].querySelector('.lang-level').value = 'Intermediate'; }

    document.getElementById('addInterestBtn').click();
    const intRow = document.querySelector('#interestsContainer .dynamic-item');
    if (intRow) intRow.querySelector('.int-title').value = 'Open Source, Hiking, Photography, Chess';

    updateLivePreview();
  }

  /* ── Utility: Escape HTML ── */
  function escHtml(str) {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // Expose escHtml globally for preview.js
  window.escHtml = escHtml;

}); // DOMContentLoaded
