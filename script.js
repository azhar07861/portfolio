const toggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

toggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('.filter.active')?.classList.remove('active');
    button.classList.add('active');

    const filter = button.dataset.filter;
    document.querySelectorAll('.project-card').forEach((card) => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

const glow = document.querySelector('.cursor-glow');
window.addEventListener('pointermove', (event) => {
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

const fallbackRepos = [
  ['g7x-camera-pro', 'A compact G7 X-style camera web app with live preview and capture controls.', 'creative'],
  ['camera', '', 'web'],
  ['Blocky-bear-', 'Teddy bear / Minecraft theme', 'creative'],
  ['Blocky-bear', 'Blocky Bear — a 4-mission Minecraft-style 3D browser game', 'creative'],
  ['Invoice', 'Invoice generator', 'tools'],
  ['EPOS_point-of-sale', 'Point of sale software (EPOS demo)', 'tools'],
  ['epos', 'EPOS', 'tools'],
  ['EPOS-Point_of_sale', 'EPOS system', 'tools'],
  ['Gas_certificate', 'Gas and landlord', 'tools'],
  ['gas_certi', '', 'tools'],
  ['gas_certificates', '', 'tools'],
  ['portfolio1.12', '', 'web'],
  ['aframe', 'A-frame Energy Monitoring Service Bangor University', 'web']
];

const liveSites = {
  aframe: 'https://azhar07861.github.io/aframe/',
  'Blocky-bear-': 'https://azhar07861.github.io/Blocky-bear-/',
  camera: 'https://azhar07861.github.io/camera/',
  epos: 'https://azhar07861.github.io/epos/',
  'EPOS_point-of-sale': 'https://azhar07861.github.io/EPOS_point-of-sale/',
  'g7x-camera-pro': 'https://azhar07861.github.io/g7x-camera-pro/',
  Gas_certificate: 'https://azhar07861.github.io/Gas_certificate/',
  Invoice: 'https://azhar07861.github.io/Invoice/',
  'portfolio1.12': 'https://azhar07861.github.io/portfolio1.12/'
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function categoryFor(repo) {
  const name = (repo.name || '').toLowerCase();
  if (/(bear|camera|aframe)/.test(name)) return 'creative';
  if (/epos|invoice|gas/.test(name)) return 'tools';
  return 'web';
}

function titleFromName(name) {
  return name
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace(/G7x/i, 'G7 X')
    .replace(/Epos/i, 'EPOS');
}

function renderProjects(repos) {
  const grid = document.querySelector('#project-grid');
  if (!grid) return;

  const visibleRepos = repos
    .filter((repo) => repo.name !== 'portfolio')
    .sort((a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0));

  grid.innerHTML = visibleRepos.map((repo, index) => {
    const name = repo.name;
    const category = repo.category || categoryFor(repo);
    const label = category === 'creative' ? 'Creative project' : category === 'tools' ? 'Practical tool' : 'Web project';
    const description = repo.description || 'A project by Azhar, hosted on GitHub.';
    const source = repo.html_url || `https://github.com/azhar07861/${encodeURIComponent(name)}`;
    const liveUrl = liveSites[name];
    const link = liveUrl || source;
    const monogram = name.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase();

    return `
      <article class="project-card ${index === 0 ? 'project-featured' : ''} reveal" data-category="${category}">
        <a class="project-image" href="${escapeHtml(link)}" target="_blank" rel="noreferrer" aria-label="${liveUrl ? 'Try' : 'View'} ${escapeHtml(name)} ${liveUrl ? 'live' : 'on GitHub'}">
          <div class="repo-visual"><span class="repo-monogram">${monogram}</span></div>
          <span class="image-label">${liveUrl ? 'LIVE DEMO' : 'SOURCE REPOSITORY'}</span>
          <span class="project-arrow">↗</span>
        </a>
        <div class="project-info">
          <div>
            <p>${String(index + 1).padStart(2, '0')} / ${label.replace(' project', '').replace(' tool', '')}</p>
            <h3>${escapeHtml(titleFromName(name))}</h3>
          </div>
          <div class="project-detail">
            <p>${escapeHtml(description)}</p>
            <div class="project-links">
              ${liveUrl ? `<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noreferrer">Try the live demo ↗</a>` : ''}
              <a href="${escapeHtml(source)}" target="_blank" rel="noreferrer">Source code ↗</a>
            </div>
          </div>
        </div>
      </article>`;
  }).join('');

  const count = visibleRepos.length;
  const countElement = document.querySelector('#project-count');
  if (countElement) countElement.textContent = String(count).padStart(2, '0');
  grid.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

async function loadProjects() {
  try {
    const response = await fetch('https://api.github.com/users/azhar07861/repos?per_page=100&type=owner&sort=updated');
    if (!response.ok) throw new Error('GitHub repository request failed');
    const repos = await response.json();
    const publicRepos = repos.filter((repo) => !repo.private && !repo.fork);
    renderProjects(publicRepos);
  } catch (error) {
    const fallback = fallbackRepos.map(([name, description, category]) => ({
      name,
      description,
      category,
      html_url: `https://github.com/azhar07861/${name}`
    }));
    renderProjects(fallback);
  }
}

document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
document.querySelector('#year').textContent = new Date().getFullYear();
loadProjects();
