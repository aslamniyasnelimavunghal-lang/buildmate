// ===================================================================
//  BuildMate Pro – Frontend Application
// ===================================================================

const API_URL = window.location.origin + '/api';
let currentUser = JSON.parse(localStorage.getItem('bmUser')) || null;

// Work categories with icons
const WORK_CATEGORIES = [
  { key: 'Site Preparation', label: 'Site Preparation', icon: 'fa-mountain-sun', sub: 'Leveling, Excavation, Demolition' },
  { key: 'Foundation Work', label: 'Foundation Work', icon: 'fa-arrow-down-long', sub: 'Digging, Concrete, Pile' },
  { key: 'Structural Work', label: 'Structural Work', icon: 'fa-building', sub: 'RCC, Beam, Column, Slab' },
  { key: 'Masonry Work', label: 'Masonry Work', icon: 'fa-trowel-bricks', sub: 'Brick, Block, Stone Wall' },
  { key: 'Carpentry', label: 'Carpentry', icon: 'fa-hammer', sub: 'Doors, Windows, Formwork' },
  { key: 'Electrical Work', label: 'Electrical Work', icon: 'fa-bolt', sub: 'Wiring, Lights, Switch, DB' },
  { key: 'Plumbing', label: 'Plumbing', icon: 'fa-faucet-drip', sub: 'Pipes, Drainage System' },
  { key: 'Flooring & Tiling', label: 'Flooring & Tiling', icon: 'fa-border-all', sub: 'Tile, Granite, Marble' },
  { key: 'Plastering & Finishing', label: 'Plastering & Finishing', icon: 'fa-paint-roller', sub: 'Wall Plaster, Painting' },
  { key: 'Roofing', label: 'Roofing', icon: 'fa-house-chimney', sub: 'Slab, Sheet Roofing' },
  { key: 'Interior Works', label: 'Interior Works', icon: 'fa-couch', sub: 'False Ceiling, Kitchen, Furniture' },
  { key: 'Exterior Works', label: 'Exterior Works', icon: 'fa-tree', sub: 'Compound Wall, Landscaping' }
];

const PROFESSIONS = [
  { key: 'Mason', icon: 'fa-trowel-bricks' },
  { key: 'Carpenter', icon: 'fa-hammer' },
  { key: 'Electrician', icon: 'fa-bolt' },
  { key: 'Plumber', icon: 'fa-faucet-drip' },
  { key: 'Welder', icon: 'fa-fire' },
  { key: 'Painter', icon: 'fa-paint-roller' },
  { key: 'Site Supervisor / Engineer', icon: 'fa-helmet-safety' }
];

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  route();
  window.addEventListener('hashchange', route);
});

// ==================== ROUTER ====================
function route() {
  const hash = window.location.hash || '#/';
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading-spinner"></div>';

  // Close mobile menu if open
  const mobileMenu = document.getElementById('mobileMenu');
  mobileMenu.classList.remove('active');

  switch (hash) {
    case '#/':
      if (currentUser) renderDashboard(main);
      else renderLanding(main);
      break;
    case '#/login':
      renderLogin(main);
      break;
    case '#/register':
      renderRegister(main);
      break;
    case '#/dashboard':
      if (!currentUser) { navigateTo('#/login'); return; }
      renderDashboard(main);
      break;
    case '#/find-masons':
      if (!currentUser) { navigateTo('#/login'); return; }
      renderFindMasons(main);
      break;
    case '#/my-projects':
      if (!currentUser) { navigateTo('#/login'); return; }
      renderMyProjects(main);
      break;
    case '#/my-team':
      if (!currentUser) { navigateTo('#/login'); return; }
      renderMyTeam(main);
      break;
    case '#/portfolio':
      if (!currentUser) { navigateTo('#/login'); return; }
      renderPortfolio(main);
      break;
    default:
      if (currentUser) renderDashboard(main);
      else renderLanding(main);
  }

  updateNavbar();
}

function navigateTo(hash) {
  window.location.hash = hash;
}

// ==================== NAVBAR ====================
function updateNavbar() {
  const navLinks = document.getElementById('navLinks');
  const mobileMenuLinks = document.getElementById('mobileMenuLinks');

  if (currentUser) {
    const roleClass = `role-${currentUser.role}`;
    const initial = currentUser.name.charAt(0).toUpperCase();

    let links = '';
    if (currentUser.role === 'owner') {
      links = `
        <a class="nav-link ${location.hash === '#/dashboard' ? 'active' : ''}" onclick="navigateTo('#/dashboard')"><i class="fa-solid fa-gauge"></i> Dashboard</a>
        <a class="nav-link ${location.hash === '#/find-masons' ? 'active' : ''}" onclick="navigateTo('#/find-masons')"><i class="fa-solid fa-magnifying-glass"></i> Find Masons</a>
        <a class="nav-link ${location.hash === '#/my-projects' ? 'active' : ''}" onclick="navigateTo('#/my-projects')"><i class="fa-solid fa-clipboard-list"></i> My Projects</a>
      `;
    } else if (currentUser.role === 'mason') {
      links = `
        <a class="nav-link ${location.hash === '#/dashboard' ? 'active' : ''}" onclick="navigateTo('#/dashboard')"><i class="fa-solid fa-gauge"></i> Dashboard</a>
        <a class="nav-link ${location.hash === '#/my-projects' ? 'active' : ''}" onclick="navigateTo('#/my-projects')"><i class="fa-solid fa-clipboard-list"></i> Projects</a>
        <a class="nav-link ${location.hash === '#/my-team' ? 'active' : ''}" onclick="navigateTo('#/my-team')"><i class="fa-solid fa-users"></i> My Team</a>
        <a class="nav-link ${location.hash === '#/portfolio' ? 'active' : ''}" onclick="navigateTo('#/portfolio')"><i class="fa-solid fa-images"></i> Portfolio</a>
      `;
    } else if (currentUser.role === 'worker') {
      links = `
        <a class="nav-link ${location.hash === '#/dashboard' ? 'active' : ''}" onclick="navigateTo('#/dashboard')"><i class="fa-solid fa-gauge"></i> Dashboard</a>
      `;
    }

    const userMenu = `
      <div class="nav-user-badge">
        <div class="nav-user-avatar">${initial}</div>
        ${currentUser.name.split(' ')[0]}
        <span class="nav-role-tag ${roleClass}">${currentUser.role}</span>
      </div>
      <button class="nav-link" onclick="logout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
    `;

    navLinks.innerHTML = links + userMenu;
    mobileMenuLinks.innerHTML = links + `<hr style="border:none;border-top:1px solid var(--dark-200);margin:0.5rem 0;">` + userMenu;
  } else {
    const html = `
      <a class="nav-link" onclick="navigateTo('#/login')"><i class="fa-solid fa-right-to-bracket"></i> Login</a>
      <button class="btn btn-primary btn-sm" onclick="navigateTo('#/register')"><i class="fa-solid fa-user-plus"></i> Sign Up</button>
    `;
    navLinks.innerHTML = html;
    mobileMenuLinks.innerHTML = html;
  }
}

function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('active');
}

function logout() {
  currentUser = null;
  localStorage.removeItem('bmUser');
  showToast('Logged out successfully', 'info');
  navigateTo('#/');
}

// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const icons = { success: 'fa-check-circle', error: 'fa-circle-exclamation', info: 'fa-circle-info', warning: 'fa-triangle-exclamation' };
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> ${message}`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==================== MODAL ====================
function showModal(html) {
  const modal = document.getElementById('appModal');
  document.getElementById('modalInner').innerHTML = html;
  setTimeout(() => modal.classList.add('active'), 10);
}

function hideModal() {
  const modal = document.getElementById('appModal');
  modal.classList.remove('active');
}

// ==================== LANDING PAGE ====================
async function renderLanding(container) {
  let stats = { total_masons: 0, total_workers: 0, total_projects: 0, total_reviews: 0 };
  try {
    const res = await fetch(`${API_URL}/stats`);
    stats = await res.json();
  } catch (e) { /* ignore */ }

  container.innerHTML = `
    <div class="hero-section">
      <h1 class="hero-title">
        Build Your Dream Home<br>
        with <span class="hero-gradient">Trusted Experts</span>
      </h1>
      <p class="hero-subtitle">
        Find top-rated masons, carpenters, electricians, plumbers, painters and skilled construction workers near you. Track your project progress daily.
      </p>
      <div class="hero-actions">
        <button class="btn btn-primary btn-lg" onclick="navigateTo('#/register')">
          <i class="fa-solid fa-rocket"></i> Get Started Free
        </button>
        <button class="btn btn-outline btn-lg" onclick="navigateTo('#/login')">
          <i class="fa-solid fa-right-to-bracket"></i> Login
        </button>
      </div>
      <div class="hero-stats">
        <div class="hero-stat">
          <div class="hero-stat-value">${stats.total_masons}+</div>
          <div class="hero-stat-label">Expert Masons</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-value">${stats.total_workers}+</div>
          <div class="hero-stat-label">Skilled Workers</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-value">${stats.total_projects}+</div>
          <div class="hero-stat-label">Projects</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-value">${stats.total_reviews}+</div>
          <div class="hero-stat-label">Reviews</div>
        </div>
      </div>
    </div>

    <div class="glass-card" style="margin-top: 2rem;">
      <div class="section-header">
        <div>
          <h2 class="section-title"><i class="fa-solid fa-helmet-safety"></i> Construction Services</h2>
          <p class="section-subtitle">All types of house building and renovation works</p>
        </div>
      </div>
      <div class="category-grid">
        ${WORK_CATEGORIES.map(c => `
          <div class="category-card" onclick="navigateTo('#/register')">
            <i class="fa-solid ${c.icon}"></i>
            <div class="category-card-title">${c.label}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="glass-card">
      <div class="section-header">
        <div>
          <h2 class="section-title"><i class="fa-solid fa-users-gear"></i> How It Works</h2>
        </div>
      </div>
      <div class="grid grid-3">
        <div class="stat-card" style="flex-direction:column; text-align:center; padding:2rem;">
          <div class="stat-icon purple" style="width:64px;height:64px;font-size:1.5rem;margin-bottom:1rem;">
            <i class="fa-solid fa-magnifying-glass"></i>
          </div>
          <h3 style="font-weight:700;margin-bottom:0.5rem;">Search &amp; Find</h3>
          <p style="font-size:0.85rem;color:var(--dark-500);">Search for top-rated masons by location, specialization and reviews</p>
        </div>
        <div class="stat-card" style="flex-direction:column; text-align:center; padding:2rem;">
          <div class="stat-icon teal" style="width:64px;height:64px;font-size:1.5rem;margin-bottom:1rem;">
            <i class="fa-solid fa-handshake"></i>
          </div>
          <h3 style="font-weight:700;margin-bottom:0.5rem;">Hire &amp; Track</h3>
          <p style="font-size:0.85rem;color:var(--dark-500);">Hire masons, get daily photo updates of your house construction</p>
        </div>
        <div class="stat-card" style="flex-direction:column; text-align:center; padding:2rem;">
          <div class="stat-icon amber" style="width:64px;height:64px;font-size:1.5rem;margin-bottom:1rem;">
            <i class="fa-solid fa-star"></i>
          </div>
          <h3 style="font-weight:700;margin-bottom:0.5rem;">Rate &amp; Review</h3>
          <p style="font-size:0.85rem;color:var(--dark-500);">Give honest ratings and reviews visible to all users</p>
        </div>
      </div>
    </div>
  `;
}

// ==================== AUTH: LOGIN ====================
function renderLogin(container) {
  container.innerHTML = `
    <div class="glass-card auth-container" style="animation: slideUp 0.4s var(--ease-out);">
      <div class="text-center mb-2">
        <div class="brand-icon" style="width:56px;height:56px;font-size:1.5rem;margin:0 auto 1rem;">
          <i class="fa-solid fa-helmet-safety"></i>
        </div>
        <h1 class="auth-title">Welcome Back</h1>
        <p class="auth-subtitle">Login to your BuildMate account</p>
      </div>
      <form id="loginForm" onsubmit="handleLogin(event)">
        <div class="form-group">
          <label class="form-label" for="loginPhone">Phone Number</label>
          <input type="tel" class="form-control" id="loginPhone" required placeholder="Enter your phone number">
        </div>
        <div class="form-group">
          <label class="form-label" for="loginPassword">Password</label>
          <input type="password" class="form-control" id="loginPassword" required placeholder="Enter your password">
        </div>
        <button type="submit" class="btn btn-primary btn-full btn-lg mt-2" id="loginBtn">
          <i class="fa-solid fa-right-to-bracket"></i> Login
        </button>
        <p class="text-center mt-2" style="font-size:0.9rem;color:var(--dark-500);">
          Don't have an account? <span class="link" onclick="navigateTo('#/register')">Create one</span>
        </p>
      </form>
    </div>
  `;
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('loginBtn');
  btn.disabled = true;
  btn.innerHTML = '<div class="loading-spinner" style="width:20px;height:20px;margin:0;border-width:2px;"></div>';

  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: document.getElementById('loginPhone').value,
        password: document.getElementById('loginPassword').value
      })
    });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      localStorage.setItem('bmUser', JSON.stringify(currentUser));
      showToast(`Welcome back, ${currentUser.name}!`, 'success');
      navigateTo('#/dashboard');
    } else {
      showToast(data.error || 'Login failed', 'error');
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Login';
    }
  } catch (err) {
    showToast('Server connection error', 'error');
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Login';
  }
}

// ==================== AUTH: REGISTER ====================
function renderRegister(container) {
  const specOptions = [
    ...PROFESSIONS.map(p => `<option value="${p.key}">${p.key}</option>`),
  ].join('');

  const categoryOptions = WORK_CATEGORIES.map(c =>
    `<option value="${c.key}">${c.label} (${c.sub})</option>`
  ).join('');

  container.innerHTML = `
    <div class="glass-card auth-container" style="max-width:640px; animation: slideUp 0.4s var(--ease-out);">
      <div class="text-center mb-2">
        <div class="brand-icon" style="width:56px;height:56px;font-size:1.5rem;margin:0 auto 1rem;">
          <i class="fa-solid fa-user-plus"></i>
        </div>
        <h1 class="auth-title">Create Account</h1>
        <p class="auth-subtitle">Join BuildMate as an owner, mason, or worker</p>
      </div>

      <form id="registerForm" onsubmit="handleRegister(event)">
        <!-- Role selection -->
        <div class="role-selector" id="roleSelector">
          <div class="role-option active" data-role="owner" onclick="selectRole('owner')">
            <i class="fa-solid fa-house-user"></i>
            House Owner
          </div>
          <div class="role-option" data-role="mason" onclick="selectRole('mason')">
            <i class="fa-solid fa-trowel-bricks"></i>
            Mason / Expert
          </div>
          <div class="role-option" data-role="worker" onclick="selectRole('worker')">
            <i class="fa-solid fa-person-digging"></i>
            Worker
          </div>
        </div>
        <input type="hidden" id="regRole" value="owner">

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="regName">Full Name *</label>
            <input type="text" class="form-control" id="regName" required placeholder="Your full name">
          </div>
          <div class="form-group">
            <label class="form-label" for="regLocation">Location / City *</label>
            <input type="text" class="form-control" id="regLocation" required placeholder="e.g. Kochi, Thrissur">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="regPhone">Phone Number *</label>
            <input type="tel" class="form-control" id="regPhone" required placeholder="Enter phone number">
          </div>
          <div class="form-group">
            <label class="form-label" for="regWhatsapp">WhatsApp Number</label>
            <input type="tel" class="form-control" id="regWhatsapp" placeholder="WhatsApp number (optional)">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="regPassword">Password *</label>
          <input type="password" class="form-control" id="regPassword" required placeholder="Create a password" minlength="4">
        </div>

        <!-- Mason/Worker specific fields -->
        <div id="extraFields" style="display:none;">
          <hr style="border:none;border-top:1px solid var(--dark-200);margin:1.5rem 0;">
          <p style="font-weight:700;color:var(--dark-800);margin-bottom:1rem;"><i class="fa-solid fa-id-card" style="color:var(--primary);"></i> Professional Details</p>

          <div class="form-row" id="masonOnlyFields">
            <div class="form-group">
              <label class="form-label" for="regAge">Age</label>
              <input type="number" class="form-control" id="regAge" placeholder="Your age" min="16" max="80">
            </div>
            <div class="form-group">
              <label class="form-label">Specializations</label>
              <select class="form-control" id="regSpecialization" multiple size="4" style="height:auto;">
                <optgroup label="👷 Profession Type">
                  ${specOptions}
                </optgroup>
                <optgroup label="🏗️ Work Category">
                  ${categoryOptions}
                </optgroup>
              </select>
              <small style="color:var(--dark-400);font-size:0.75rem;">Hold Ctrl/Cmd to select multiple</small>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="regExp">Experience (Years) *</label>
            <input type="number" class="form-control" id="regExp" placeholder="Years of experience" min="0" max="50">
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-full btn-lg mt-2" id="regBtn">
          <i class="fa-solid fa-user-plus"></i> Create Account
        </button>
        <p class="text-center mt-2" style="font-size:0.9rem;color:var(--dark-500);">
          Already have an account? <span class="link" onclick="navigateTo('#/login')">Login</span>
        </p>
      </form>
    </div>
  `;
}

function selectRole(role) {
  document.querySelectorAll('.role-option').forEach(el => el.classList.remove('active'));
  document.querySelector(`.role-option[data-role="${role}"]`).classList.add('active');
  document.getElementById('regRole').value = role;

  const extraFields = document.getElementById('extraFields');
  const masonOnly = document.getElementById('masonOnlyFields');

  if (role === 'mason') {
    extraFields.style.display = 'block';
    masonOnly.style.display = 'grid';
  } else if (role === 'worker') {
    extraFields.style.display = 'block';
    masonOnly.style.display = 'none';
  } else {
    extraFields.style.display = 'none';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = document.getElementById('regBtn');
  btn.disabled = true;
  btn.innerHTML = '<div class="loading-spinner" style="width:20px;height:20px;margin:0;border-width:2px;"></div>';

  const role = document.getElementById('regRole').value;
  const specSelect = document.getElementById('regSpecialization');
  const selectedSpecs = specSelect ? Array.from(specSelect.selectedOptions).map(o => o.value) : [];

  try {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role,
        name: document.getElementById('regName').value,
        location: document.getElementById('regLocation').value,
        phone: document.getElementById('regPhone').value,
        whatsapp: document.getElementById('regWhatsapp').value,
        password: document.getElementById('regPassword').value,
        age: document.getElementById('regAge').value,
        specializations: selectedSpecs.length > 0 ? selectedSpecs : ['Mason'],
        experience: document.getElementById('regExp').value
      })
    });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      localStorage.setItem('bmUser', JSON.stringify(currentUser));
      showToast(`Account created! Welcome, ${currentUser.name}`, 'success');
      navigateTo('#/dashboard');
    } else {
      showToast(data.error || 'Registration failed', 'error');
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Account';
    }
  } catch (err) {
    showToast('Server connection error', 'error');
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Account';
  }
}

// ==================== DASHBOARDS ====================
function renderDashboard(container) {
  if (currentUser.role === 'owner') renderOwnerDashboard(container);
  else if (currentUser.role === 'mason') renderMasonDashboard(container);
  else if (currentUser.role === 'worker') renderWorkerDashboard(container);
}

// ==================== OWNER DASHBOARD ====================
async function renderOwnerDashboard(container) {
  let projects = [];
  try {
    const res = await fetch(`${API_URL}/projects/${currentUser.id}`);
    projects = await res.json();
  } catch (e) { /* ignore */ }

  const activeProjects = projects.filter(p => p.status !== 'completed');
  const completedProjects = projects.filter(p => p.status === 'completed');

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><i class="fa-solid fa-gauge"></i> Owner Dashboard</h1>
        <p class="section-subtitle">Manage your house construction projects</p>
      </div>
      <button class="btn btn-primary" onclick="navigateTo('#/find-masons')">
        <i class="fa-solid fa-magnifying-glass"></i> Find Masons
      </button>
    </div>

    <div class="grid grid-4" style="margin-bottom:1.5rem;">
      <div class="stat-card">
        <div class="stat-icon purple"><i class="fa-solid fa-clipboard-list"></i></div>
        <div>
          <div class="stat-value">${projects.length}</div>
          <div class="stat-label">Total Projects</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon teal"><i class="fa-solid fa-spinner"></i></div>
        <div>
          <div class="stat-value">${activeProjects.length}</div>
          <div class="stat-label">Active</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i class="fa-solid fa-circle-check"></i></div>
        <div>
          <div class="stat-value">${completedProjects.length}</div>
          <div class="stat-label">Completed</div>
        </div>
      </div>
    </div>

    ${activeProjects.length > 0 ? `
      <div class="glass-card">
        <h2 class="section-title mb-2"><i class="fa-solid fa-spinner"></i> Active Projects</h2>
        <div class="grid grid-2">
          ${activeProjects.map(p => renderProjectCard(p, 'owner')).join('')}
        </div>
      </div>
    ` : ''}

    ${completedProjects.length > 0 ? `
      <div class="glass-card">
        <h2 class="section-title mb-2"><i class="fa-solid fa-circle-check"></i> Completed Projects</h2>
        <div class="grid grid-2">
          ${completedProjects.map(p => renderProjectCard(p, 'owner')).join('')}
        </div>
      </div>
    ` : ''}

    ${projects.length === 0 ? `
      <div class="glass-card">
        <div class="empty-state">
          <i class="fa-solid fa-clipboard-list"></i>
          <p>No projects yet. Find masons to start your first project!</p>
          <button class="btn btn-primary mt-2" onclick="navigateTo('#/find-masons')">
            <i class="fa-solid fa-magnifying-glass"></i> Find Masons Now
          </button>
        </div>
      </div>
    ` : ''}
  `;
}

function renderProjectCard(project, viewerRole) {
  const statusColors = { pending: 'badge-pending', active: 'badge-active', completed: 'badge-completed' };

  let contactInfo = '';
  let actions = '';

  if (viewerRole === 'owner') {
    contactInfo = `
      <li><i class="fa-solid fa-helmet-safety"></i> Mason: <strong>${project.mason_name || 'Unknown'}</strong></li>
      <li><i class="fa-solid fa-phone"></i> ${project.mason_phone || 'N/A'}</li>
    `;
    actions = `
      <button class="btn btn-outline btn-sm" onclick="viewProjectUpdates(${project.id})"><i class="fa-solid fa-timeline"></i> Updates (${project.update_count || 0})</button>
      <button class="btn btn-accent btn-sm" onclick="rateUser(${project.mason_id}, ${project.id}, 'Mason')"><i class="fa-solid fa-star"></i> Rate</button>
      ${project.status !== 'completed' ? `<button class="btn btn-secondary btn-sm" onclick="markProjectCompleted(${project.id})"><i class="fa-solid fa-check"></i> Complete</button>` : ''}
    `;
  } else if (viewerRole === 'mason') {
    contactInfo = `
      <li><i class="fa-solid fa-user"></i> Client: <strong>${project.owner_name || 'Unknown'}</strong></li>
      <li><i class="fa-solid fa-location-dot"></i> ${project.owner_location || 'N/A'}</li>
      <li><i class="fa-solid fa-phone"></i> ${project.owner_phone || 'N/A'}</li>
    `;
    actions = `
      <button class="btn btn-primary btn-sm" onclick="viewProjectUpdates(${project.id})"><i class="fa-solid fa-camera"></i> Post Update</button>
      ${project.status === 'pending' ? `<button class="btn btn-secondary btn-sm" onclick="changeProjectStatus(${project.id}, 'active')"><i class="fa-solid fa-play"></i> Start</button>` : ''}
    `;
  }

  const catIcon = WORK_CATEGORIES.find(c => c.key === project.category)?.icon || 'fa-trowel-bricks';

  return `
    <div class="project-card">
      <div class="project-card-header">
        <div class="project-title"><i class="fa-solid ${catIcon}"></i> ${project.category}</div>
        <span class="badge ${statusColors[project.status] || 'badge-pending'}">${project.status}</span>
      </div>
      <div class="project-card-body">
        <ul class="mason-info-list" style="margin-bottom:0.5rem;">
          ${contactInfo}
          <li><i class="fa-solid fa-calendar"></i> Started: ${new Date(project.created_at).toLocaleDateString()}</li>
        </ul>
      </div>
      <div class="project-card-actions">${actions}</div>
    </div>
  `;
}

// ==================== FIND MASONS (Owner) ====================
async function renderFindMasons(container) {
  const specOptions = [
    '<option value="">All Categories</option>',
    '<optgroup label="👷 Profession">',
    ...PROFESSIONS.map(p => `<option value="${p.key}">${p.key}</option>`),
    '</optgroup>',
    '<optgroup label="🏗️ Work Type">',
    ...WORK_CATEGORIES.map(c => `<option value="${c.key}">${c.label}</option>`),
    '</optgroup>'
  ].join('');

  container.innerHTML = `
    <div class="glass-card">
      <div class="section-header">
        <div>
          <h1 class="section-title"><i class="fa-solid fa-magnifying-glass"></i> Find Expert Masons</h1>
          <p class="section-subtitle">Search by location and specialization • Sorted by top ratings</p>
        </div>
      </div>
      <div class="search-bar">
        <input type="text" class="form-control" id="searchLocation" placeholder="📍 Enter your location/city..." value="${currentUser.location || ''}">
        <select class="form-control" id="searchSpec" style="max-width:280px;">${specOptions}</select>
        <button class="btn btn-primary" onclick="loadMasons()"><i class="fa-solid fa-search"></i> Search</button>
      </div>
      <div id="masonResults"></div>
    </div>
  `;

  loadMasons();
}

async function loadMasons() {
  const loc = document.getElementById('searchLocation').value;
  const spec = document.getElementById('searchSpec').value;
  const results = document.getElementById('masonResults');

  results.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const res = await fetch(`${API_URL}/masons?location=${encodeURIComponent(loc)}&specialization=${encodeURIComponent(spec)}`);
    const masons = await res.json();

    if (masons.length === 0) {
      results.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-magnifying-glass"></i>
          <p>No masons found for this search. Try a different location or category.</p>
        </div>
      `;
      return;
    }

    results.innerHTML = `
      <p style="color:var(--dark-500);margin-bottom:1rem;font-size:0.85rem;">${masons.length} mason(s) found • Sorted by highest rating</p>
      <div class="grid grid-3">
        ${masons.map(m => renderMasonCard(m)).join('')}
      </div>
    `;
  } catch (err) {
    results.innerHTML = '<div class="empty-state"><p>Error loading masons. Please try again.</p></div>';
  }
}

function renderMasonCard(mason) {
  const specs = (mason.specializations || []).slice(0, 3).map(s =>
    `<span class="mason-specialization-tag"><i class="fa-solid fa-tag"></i> ${s}</span>`
  ).join(' ');

  const whatsappLink = mason.whatsapp ?
    `<a href="https://wa.me/${mason.whatsapp.replace(/\D/g, '')}" target="_blank" class="btn btn-whatsapp btn-sm" style="flex:0 0 auto;"><i class="fa-brands fa-whatsapp"></i></a>` : '';

  return `
    <div class="mason-card">
      <div class="mason-card-body">
        <div class="mason-card-header">
          <div>
            <div class="mason-name">${mason.name}</div>
            <div style="margin-top:0.35rem;">${specs}</div>
          </div>
          <div class="rating-badge" onclick="viewUserReviews(${mason.id}, '${escapeName(mason.name)}')" title="Click to read ${mason.review_count} reviews">
            <i class="fa-solid fa-star"></i> ${mason.rating.toFixed(1)}
            <span style="font-size:0.7rem;font-weight:500;">(${mason.review_count})</span>
          </div>
        </div>
        <ul class="mason-info-list">
          <li><i class="fa-solid fa-location-dot"></i> ${mason.location || 'N/A'}</li>
          <li><i class="fa-solid fa-calendar-check"></i> ${mason.experience_years} years experience</li>
          <li><i class="fa-solid fa-users"></i> Team: ${mason.team_size} workers</li>
          ${mason.age ? `<li><i class="fa-solid fa-user"></i> Age: ${mason.age}</li>` : ''}
          ${mason.portfolio_count > 0 ? `<li><i class="fa-solid fa-images"></i> ${mason.portfolio_count} work photos</li>` : ''}
        </ul>
        <div class="mason-contact-bar">
          <div class="contact-row"><i class="fa-solid fa-phone" style="color:var(--success);"></i> <a href="tel:${mason.phone}" style="color:var(--dark-600);text-decoration:none;">${mason.phone}</a></div>
          ${mason.whatsapp ? `<div class="contact-row"><i class="fa-brands fa-whatsapp" style="color:#25D366;"></i> <a href="https://wa.me/${mason.whatsapp.replace(/\D/g, '')}" target="_blank" style="color:var(--dark-600);text-decoration:none;">${mason.whatsapp}</a></div>` : ''}
        </div>
      </div>
      <div class="mason-card-actions">
        <button class="btn btn-primary btn-sm" onclick="hireMason(${mason.id})"><i class="fa-solid fa-handshake"></i> Hire</button>
        <button class="btn btn-outline btn-sm" onclick="viewMasonPortfolio(${mason.id}, '${escapeName(mason.name)}')"><i class="fa-solid fa-images"></i> Photos</button>
        <button class="btn btn-accent btn-sm" onclick="viewUserReviews(${mason.id}, '${escapeName(mason.name)}')"><i class="fa-solid fa-star"></i> Reviews</button>
        ${whatsappLink}
      </div>
    </div>
  `;
}

function escapeName(name) {
  return name.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// ==================== HIRE MASON ====================
function hireMason(masonId) {
  const categoryOptions = WORK_CATEGORIES.map(c =>
    `<option value="${c.key}">${c.label} — ${c.sub}</option>`
  ).join('');

  showModal(`
    <h3 class="modal-title"><i class="fa-solid fa-handshake" style="color:var(--primary);"></i> Hire Mason for Project</h3>
    <div class="form-group">
      <label class="form-label">Select Work Category *</label>
      <select class="form-control" id="hireCategory">${categoryOptions}</select>
    </div>
    <div class="form-group">
      <label class="form-label">Project Description (optional)</label>
      <textarea class="form-control" id="hireDescription" rows="3" placeholder="Describe your project requirements..."></textarea>
    </div>
    <button class="btn btn-primary btn-full" onclick="confirmHire(${masonId})">
      <i class="fa-solid fa-check"></i> Confirm & Start Project
    </button>
  `);
}

async function confirmHire(masonId) {
  const category = document.getElementById('hireCategory').value;
  const description = document.getElementById('hireDescription').value;

  try {
    const res = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        owner_id: currentUser.id,
        mason_id: masonId,
        category,
        description
      })
    });
    const data = await res.json();
    if (data.success) {
      hideModal();
      showToast('Project created successfully! Mason will be notified.', 'success');
      navigateTo('#/my-projects');
    }
  } catch (err) {
    showToast('Error creating project', 'error');
  }
}

// ==================== MY PROJECTS ====================
async function renderMyProjects(container) {
  let projects = [];
  try {
    const res = await fetch(`${API_URL}/projects/${currentUser.id}`);
    projects = await res.json();
  } catch (e) { /* ignore */ }

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><i class="fa-solid fa-clipboard-list"></i> My Projects</h1>
        <p class="section-subtitle">${projects.length} project(s) total</p>
      </div>
      ${currentUser.role === 'owner' ? `
        <button class="btn btn-primary" onclick="navigateTo('#/find-masons')">
          <i class="fa-solid fa-plus"></i> New Project
        </button>
      ` : ''}
    </div>

    ${projects.length > 0 ? `
      <div class="grid grid-2">
        ${projects.map(p => renderProjectCard(p, currentUser.role)).join('')}
      </div>
    ` : `
      <div class="glass-card">
        <div class="empty-state">
          <i class="fa-solid fa-clipboard-list"></i>
          <p>No projects yet.</p>
        </div>
      </div>
    `}
  `;
}

// ==================== PROJECT UPDATES (Timeline) ====================
async function viewProjectUpdates(projectId) {
  try {
    const res = await fetch(`${API_URL}/updates/${projectId}`);
    const updates = await res.json();

    let html = `<h3 class="modal-title"><i class="fa-solid fa-timeline" style="color:var(--primary);"></i> Project Updates</h3>`;

    // Mason can post updates
    if (currentUser.role === 'mason') {
      html += `
        <div style="background:var(--dark-50);padding:1rem;border-radius:var(--radius-md);border:1px solid var(--dark-200);margin-bottom:1.5rem;">
          <p style="font-weight:700;margin-bottom:0.75rem;color:var(--dark-800);"><i class="fa-solid fa-camera"></i> Post Daily Update</p>
          <input type="text" class="form-control mb-1" id="updateText" placeholder="Today's progress... (e.g., Plastering done for hall)">
          <div style="display:flex;gap:0.5rem;">
            <input type="file" id="updatePhoto" accept="image/*" class="form-control" style="flex:1;">
            <button class="btn btn-primary" onclick="postProjectUpdate(${projectId})"><i class="fa-solid fa-paper-plane"></i> Post</button>
          </div>
        </div>
      `;
    }

    if (updates.length === 0) {
      html += '<div class="empty-state" style="padding:1.5rem;"><i class="fa-solid fa-timeline"></i><p>No updates posted yet.</p></div>';
    } else {
      html += '<div class="timeline">';
      html += updates.map(u => `
        <div class="timeline-item">
          <div class="timeline-date">${new Date(u.created_at).toLocaleString()}</div>
          <div class="timeline-text">${u.description}</div>
          ${u.image_url ? `<img src="${u.image_url}" class="timeline-img" onclick="window.open('${u.image_url}','_blank')">` : ''}
        </div>
      `).join('');
      html += '</div>';
    }

    showModal(html);
  } catch (err) {
    showToast('Error loading updates', 'error');
  }
}

async function postProjectUpdate(projectId) {
  const desc = document.getElementById('updateText').value;
  const photoInput = document.getElementById('updatePhoto');
  if (!desc) { showToast('Please enter a description', 'warning'); return; }

  const formData = new FormData();
  formData.append('project_id', projectId);
  formData.append('description', desc);
  if (photoInput && photoInput.files[0]) {
    formData.append('photo', photoInput.files[0]);
  }

  try {
    await fetch(`${API_URL}/updates`, { method: 'POST', body: formData });
    showToast('Update posted!', 'success');
    viewProjectUpdates(projectId);
  } catch (err) {
    showToast('Error posting update', 'error');
  }
}

async function markProjectCompleted(projectId) {
  if (confirm('Mark this project as completed?')) {
    await fetch(`${API_URL}/projects/${projectId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed' })
    });
    showToast('Project marked as completed!', 'success');
    route(); // Refresh
  }
}

async function changeProjectStatus(projectId, status) {
  await fetch(`${API_URL}/projects/${projectId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  showToast(`Project status changed to ${status}`, 'success');
  route();
}

// ==================== MASON DASHBOARD ====================
async function renderMasonDashboard(container) {
  let projects = [], workers = [], profile = {};
  try {
    const [projRes, workRes, profRes] = await Promise.all([
      fetch(`${API_URL}/projects/${currentUser.id}`),
      fetch(`${API_URL}/workers/my/${currentUser.id}`),
      fetch(`${API_URL}/user/${currentUser.id}`)
    ]);
    projects = await projRes.json();
    workers = await workRes.json();
    profile = await profRes.json();
  } catch (e) { /* ignore */ }

  const activeProjects = projects.filter(p => p.status !== 'completed');

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><i class="fa-solid fa-gauge"></i> Mason Dashboard</h1>
        <p class="section-subtitle">Welcome back, ${currentUser.name}</p>
      </div>
    </div>

    ${profile.promoted_from_worker ? `
      <div class="promotion-banner">
        <div class="promotion-icon">🏆</div>
        <div class="promotion-text">
          <h3>Promoted to Mason!</h3>
          <p>Congratulations! You were promoted from worker to mason based on your excellent ratings.</p>
        </div>
      </div>
    ` : ''}

    <div class="grid grid-4" style="margin-bottom:1.5rem;">
      <div class="stat-card">
        <div class="stat-icon purple"><i class="fa-solid fa-star"></i></div>
        <div>
          <div class="stat-value">${(profile.rating || 0).toFixed(1)}</div>
          <div class="stat-label">Rating (${profile.review_count || 0} reviews)</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon teal"><i class="fa-solid fa-clipboard-list"></i></div>
        <div>
          <div class="stat-value">${activeProjects.length}</div>
          <div class="stat-label">Active Projects</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green"><i class="fa-solid fa-users"></i></div>
        <div>
          <div class="stat-value">${workers.length}</div>
          <div class="stat-label">Team Members</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon amber"><i class="fa-solid fa-circle-check"></i></div>
        <div>
          <div class="stat-value">${profile.completed_projects || 0}</div>
          <div class="stat-label">Completed</div>
        </div>
      </div>
    </div>

    ${activeProjects.length > 0 ? `
      <div class="glass-card">
        <h2 class="section-title mb-2"><i class="fa-solid fa-clipboard-list"></i> Active Projects</h2>
        <div class="grid grid-2">
          ${activeProjects.map(p => renderProjectCard(p, 'mason')).join('')}
        </div>
      </div>
    ` : `
      <div class="glass-card">
        <div class="empty-state">
          <i class="fa-solid fa-clipboard-list"></i>
          <p>No active projects. House owners will assign projects to you.</p>
        </div>
      </div>
    `}

    <div class="glass-card">
      <div class="section-header">
        <h2 class="section-title"><i class="fa-solid fa-images"></i> Work Portfolio</h2>
        <button class="btn btn-outline btn-sm" onclick="navigateTo('#/portfolio')"><i class="fa-solid fa-plus"></i> Manage Photos</button>
      </div>
      <div id="dashboardPortfolio"><div class="loading-spinner"></div></div>
    </div>
  `;

  // Load portfolio preview
  loadDashboardPortfolio();
}

async function loadDashboardPortfolio() {
  try {
    const res = await fetch(`${API_URL}/mason/portfolio/${currentUser.id}`);
    const photos = await res.json();
    const container = document.getElementById('dashboardPortfolio');

    if (photos.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding:1.5rem;">
          <i class="fa-solid fa-images"></i>
          <p>No portfolio photos yet. Add photos of your best work!</p>
          <button class="btn btn-primary btn-sm mt-1" onclick="navigateTo('#/portfolio')"><i class="fa-solid fa-plus"></i> Add Photos</button>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="portfolio-grid">
        ${photos.slice(0, 6).map(p => `
          <div class="portfolio-item" onclick="window.open('${p.image_url}', '_blank')">
            <img src="${p.image_url}" alt="${p.caption}" loading="lazy">
            ${p.caption ? `<div class="portfolio-caption">${p.caption}</div>` : ''}
          </div>
        `).join('')}
      </div>
      ${photos.length > 6 ? `<p class="text-center mt-1"><span class="link" onclick="navigateTo('#/portfolio')">View all ${photos.length} photos →</span></p>` : ''}
    `;
  } catch (e) {
    document.getElementById('dashboardPortfolio').innerHTML = '<p>Error loading portfolio</p>';
  }
}

// ==================== MY TEAM (Mason) ====================
async function renderMyTeam(container) {
  let myWorkers = [], unassigned = [];
  try {
    const [myRes, unRes] = await Promise.all([
      fetch(`${API_URL}/workers/my/${currentUser.id}`),
      fetch(`${API_URL}/workers/unassigned?location=${encodeURIComponent(currentUser.location || '')}`)
    ]);
    myWorkers = await myRes.json();
    unassigned = await unRes.json();
  } catch (e) { /* ignore */ }

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><i class="fa-solid fa-users"></i> My Team</h1>
        <p class="section-subtitle">${myWorkers.length} worker(s) in your team</p>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="glass-card">
        <h2 class="section-title" style="font-size:1.2rem;"><i class="fa-solid fa-user-check"></i> My Workers</h2>
        ${myWorkers.length === 0 ? `
          <div class="empty-state" style="padding:1rem;">
            <p>No workers in your team yet. Hire from available workers.</p>
          </div>
        ` : myWorkers.map(w => `
          <div class="worker-row">
            <div class="worker-avatar">${w.name.charAt(0)}</div>
            <div class="worker-info">
              <div class="worker-name">${w.name}</div>
              <div class="worker-meta">
                <span><i class="fa-solid fa-location-dot"></i> ${w.location || 'N/A'}</span>
                <span><i class="fa-solid fa-clock"></i> ${w.experience_years}yr</span>
                <span><i class="fa-solid fa-star" style="color:var(--accent);"></i> ${w.rating.toFixed(1)} (${w.review_count})</span>
              </div>
            </div>
            <div class="worker-actions">
              <button class="btn btn-accent btn-sm" onclick="rateUser(${w.user_id}, null, 'Worker')"><i class="fa-solid fa-star"></i></button>
              <button class="btn btn-ghost btn-sm" onclick="releaseWorker(${w.user_id})" title="Release worker"><i class="fa-solid fa-user-minus"></i></button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="glass-card">
        <h2 class="section-title" style="font-size:1.2rem;"><i class="fa-solid fa-user-plus"></i> Available Workers</h2>
        ${unassigned.length === 0 ? `
          <div class="empty-state" style="padding:1rem;">
            <p>No unassigned workers available in your area.</p>
          </div>
        ` : unassigned.map(w => `
          <div class="worker-row">
            <div class="worker-avatar" style="background: linear-gradient(135deg, var(--secondary), #0891B2);">${w.name.charAt(0)}</div>
            <div class="worker-info">
              <div class="worker-name">${w.name}</div>
              <div class="worker-meta">
                <span><i class="fa-solid fa-location-dot"></i> ${w.location || 'N/A'}</span>
                <span><i class="fa-solid fa-clock"></i> ${w.experience_years}yr exp</span>
                <span><i class="fa-solid fa-star" style="color:var(--accent);"></i> ${w.rating.toFixed(1)}</span>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="hireWorker(${w.user_id})"><i class="fa-solid fa-plus"></i> Hire</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

async function hireWorker(workerId) {
  try {
    await fetch(`${API_URL}/workers/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ worker_id: workerId, mason_id: currentUser.id })
    });
    showToast('Worker added to your team!', 'success');
    renderMyTeam(document.getElementById('mainContent'));
  } catch (err) {
    showToast('Error hiring worker', 'error');
  }
}

async function releaseWorker(workerId) {
  if (confirm('Release this worker from your team?')) {
    try {
      await fetch(`${API_URL}/workers/release`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ worker_id: workerId, mason_id: currentUser.id })
      });
      showToast('Worker released', 'info');
      renderMyTeam(document.getElementById('mainContent'));
    } catch (err) {
      showToast('Error releasing worker', 'error');
    }
  }
}

// ==================== PORTFOLIO (Mason) ====================
async function renderPortfolio(container) {
  let photos = [];
  try {
    const res = await fetch(`${API_URL}/mason/portfolio/${currentUser.id}`);
    photos = await res.json();
  } catch (e) { /* ignore */ }

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><i class="fa-solid fa-images"></i> My Work Portfolio</h1>
        <p class="section-subtitle">Showcase your best work to attract clients • ${photos.length} photo(s)</p>
      </div>
    </div>

    <div class="glass-card">
      <h3 style="font-weight:700;margin-bottom:1rem;"><i class="fa-solid fa-camera-retro" style="color:var(--primary);"></i> Add New Photo</h3>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Photo *</label>
          <input type="file" class="form-control" id="portfolioFile" accept="image/*" required>
        </div>
        <div class="form-group">
          <label class="form-label">Work Category</label>
          <select class="form-control" id="portfolioCategory">
            ${WORK_CATEGORIES.map(c => `<option value="${c.key}">${c.label}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Caption / Description</label>
        <input type="text" class="form-control" id="portfolioCaption" placeholder="e.g., Tiling work for 3BHK apartment">
      </div>
      <button class="btn btn-primary" onclick="uploadPortfolioPhoto()"><i class="fa-solid fa-cloud-arrow-up"></i> Upload Photo</button>
    </div>

    <div class="glass-card">
      <h3 style="font-weight:700;margin-bottom:1rem;"><i class="fa-solid fa-images" style="color:var(--primary);"></i> My Photos</h3>
      ${photos.length === 0 ? `
        <div class="empty-state" style="padding:1.5rem;">
          <i class="fa-solid fa-images"></i>
          <p>No photos yet. Upload photos of your completed work!</p>
        </div>
      ` : `
        <div class="portfolio-grid">
          ${photos.map(p => `
            <div class="portfolio-item" style="position:relative;">
              <img src="${p.image_url}" alt="${p.caption}" loading="lazy" onclick="window.open('${p.image_url}','_blank')">
              <div class="portfolio-caption">
                ${p.caption || p.category || ''}
                <button onclick="event.stopPropagation(); deletePortfolioPhoto(${p.id})" style="background:rgba(239,68,68,0.9);border:none;color:white;border-radius:4px;padding:2px 6px;cursor:pointer;float:right;font-size:0.7rem;">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

async function uploadPortfolioPhoto() {
  const fileInput = document.getElementById('portfolioFile');
  const caption = document.getElementById('portfolioCaption').value;
  const category = document.getElementById('portfolioCategory').value;

  if (!fileInput.files[0]) {
    showToast('Please select a photo', 'warning');
    return;
  }

  const formData = new FormData();
  formData.append('mason_id', currentUser.id);
  formData.append('photo', fileInput.files[0]);
  formData.append('caption', caption);
  formData.append('category', category);

  try {
    const res = await fetch(`${API_URL}/mason/portfolio`, { method: 'POST', body: formData });
    const data = await res.json();
    if (data.success) {
      showToast('Photo uploaded!', 'success');
      renderPortfolio(document.getElementById('mainContent'));
    }
  } catch (err) {
    showToast('Error uploading photo', 'error');
  }
}

async function deletePortfolioPhoto(photoId) {
  if (confirm('Delete this photo?')) {
    try {
      await fetch(`${API_URL}/mason/portfolio/${photoId}`, { method: 'DELETE' });
      showToast('Photo deleted', 'info');
      renderPortfolio(document.getElementById('mainContent'));
    } catch (err) {
      showToast('Error deleting photo', 'error');
    }
  }
}

// View mason portfolio (from search results)
async function viewMasonPortfolio(masonId, name) {
  try {
    const res = await fetch(`${API_URL}/mason/portfolio/${masonId}`);
    const photos = await res.json();

    let html = `<h3 class="modal-title"><i class="fa-solid fa-images" style="color:var(--primary);"></i> ${name}'s Work Photos</h3>`;

    if (photos.length === 0) {
      html += '<div class="empty-state" style="padding:1.5rem;"><i class="fa-solid fa-images"></i><p>No portfolio photos yet.</p></div>';
    } else {
      html += `
        <div class="portfolio-grid" style="grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));">
          ${photos.map(p => `
            <div class="portfolio-item" onclick="window.open('${p.image_url}','_blank')">
              <img src="${p.image_url}" alt="${p.caption}" loading="lazy">
              ${p.caption ? `<div class="portfolio-caption">${p.caption}</div>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    }

    showModal(html);
  } catch (err) {
    showToast('Error loading portfolio', 'error');
  }
}

// ==================== WORKER DASHBOARD ====================
async function renderWorkerDashboard(container) {
  let worker = {}, activeProjects = [];
  try {
    const [wRes, pRes] = await Promise.all([
      fetch(`${API_URL}/workers/details/${currentUser.id}`),
      fetch(`${API_URL}/projects/active/list?location=${encodeURIComponent(currentUser.location || '')}`)
    ]);
    worker = await wRes.json();
    activeProjects = await pRes.json();
  } catch (e) { /* ignore */ }

  // Promotion progress
  const ratingProgress = Math.min((worker.rating || 0) / 4.5 * 100, 100);
  const reviewProgress = Math.min((worker.review_count || 0) / 5 * 100, 100);
  const expProgress = Math.min((worker.experience_years || 0) / 2 * 100, 100);
  const overallProgress = Math.round((ratingProgress + reviewProgress + expProgress) / 3);

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title"><i class="fa-solid fa-person-digging"></i> Worker Dashboard</h1>
        <p class="section-subtitle">Welcome back, ${currentUser.name}</p>
      </div>
    </div>

    <!-- Promotion Progress -->
    <div class="glass-card">
      <div class="section-header" style="margin-bottom:1rem;">
        <h2 class="section-title" style="font-size:1.2rem;"><i class="fa-solid fa-trophy"></i> Mason Promotion Progress</h2>
        <span class="badge badge-promoted">${overallProgress}% Complete</span>
      </div>
      <p style="color:var(--dark-500);font-size:0.85rem;margin-bottom:1rem;">
        Reach all 3 milestones to automatically become a Mason!
      </p>
      <div class="grid grid-3">
        <div style="padding:1rem;background:var(--dark-50);border-radius:var(--radius-md);border:1px solid var(--dark-200);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
            <span style="font-weight:700;font-size:0.85rem;">⭐ Rating ≥ 4.5</span>
            <span style="font-weight:700;color:${worker.rating >= 4.5 ? 'var(--success)' : 'var(--dark-400)'};">${(worker.rating || 0).toFixed(1)} / 4.5</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${ratingProgress}%;"></div></div>
        </div>
        <div style="padding:1rem;background:var(--dark-50);border-radius:var(--radius-md);border:1px solid var(--dark-200);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
            <span style="font-weight:700;font-size:0.85rem;">📝 Reviews ≥ 5</span>
            <span style="font-weight:700;color:${worker.review_count >= 5 ? 'var(--success)' : 'var(--dark-400)'};">${worker.review_count || 0} / 5</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${reviewProgress}%;"></div></div>
        </div>
        <div style="padding:1rem;background:var(--dark-50);border-radius:var(--radius-md);border:1px solid var(--dark-200);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
            <span style="font-weight:700;font-size:0.85rem;">📅 Experience ≥ 2yr</span>
            <span style="font-weight:700;color:${worker.experience_years >= 2 ? 'var(--success)' : 'var(--dark-400)'};">${worker.experience_years || 0} / 2</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${expProgress}%;"></div></div>
        </div>
      </div>
    </div>

    <div class="grid grid-2">
      <!-- My Profile -->
      <div class="glass-card">
        <h2 class="section-title" style="font-size:1.2rem;"><i class="fa-solid fa-id-card"></i> My Profile</h2>
        <div class="grid grid-2" style="gap:0.75rem;margin-top:1rem;">
          <div class="stat-card">
            <div class="stat-icon amber"><i class="fa-solid fa-star"></i></div>
            <div>
              <div class="stat-value">${(worker.rating || 0).toFixed(1)}</div>
              <div class="stat-label">${worker.review_count || 0} Reviews</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon purple"><i class="fa-solid fa-clock"></i></div>
            <div>
              <div class="stat-value">${worker.experience_years || 0}</div>
              <div class="stat-label">Years Exp</div>
            </div>
          </div>
        </div>

        <div style="margin-top:1.5rem;">
          <h3 style="font-weight:700;font-size:0.95rem;margin-bottom:0.75rem;">Current Assignment</h3>
          ${worker.mason_name ? `
            <div style="background:linear-gradient(135deg, var(--primary-light), rgba(6,182,212,0.08));border:1.5px solid var(--primary);padding:1.25rem;border-radius:var(--radius-md);">
              <div style="font-weight:700;font-size:1rem;color:var(--dark-900);">${worker.mason_name}</div>
              <div style="color:var(--dark-500);font-size:0.85rem;margin-top:0.25rem;">
                <i class="fa-solid fa-phone" style="color:var(--success);"></i> ${worker.mason_phone || 'N/A'}
              </div>
              ${worker.mason_location ? `<div style="color:var(--dark-500);font-size:0.85rem;margin-top:0.15rem;"><i class="fa-solid fa-location-dot" style="color:var(--primary);"></i> ${worker.mason_location}</div>` : ''}
              <span class="badge badge-active mt-1">Working Under Mason</span>
            </div>
          ` : `
            <div class="empty-state" style="padding:1rem;background:var(--dark-50);border-radius:var(--radius-md);border:1px dashed var(--dark-300);">
              <p style="font-size:0.85rem;">Not assigned to any mason yet. Masons in your area can hire you.</p>
            </div>
          `}
        </div>
      </div>

      <!-- Active Projects Nearby -->
      <div class="glass-card">
        <div class="section-header" style="margin-bottom:1rem;">
          <h2 class="section-title" style="font-size:1.2rem;"><i class="fa-solid fa-map-location-dot"></i> Active Projects Near You</h2>
        </div>
        <div class="search-bar" style="margin-bottom:1rem;">
          <input type="text" class="form-control" id="workerSearchLoc" placeholder="📍 Search location..." value="${currentUser.location || ''}">
          <button class="btn btn-primary btn-sm" onclick="refreshWorkerProjects()"><i class="fa-solid fa-search"></i></button>
        </div>
        <div id="workerActiveProjects">
          ${activeProjects.length === 0 ? `
            <div class="empty-state" style="padding:1rem;">
              <p>No active projects in your area yet.</p>
            </div>
          ` : activeProjects.map(p => `
            <div class="worker-row" style="flex-direction:column;align-items:stretch;gap:0.5rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong><i class="fa-solid fa-trowel-bricks" style="color:var(--primary);"></i> ${p.category}</strong>
                <span class="badge badge-active">Active</span>
              </div>
              <div style="font-size:0.85rem;color:var(--dark-500);">
                <div><i class="fa-solid fa-location-dot"></i> ${p.work_location || 'Unknown'}</div>
                <div><i class="fa-solid fa-helmet-safety"></i> Mason: ${p.mason_name || 'Unknown'}</div>
                <div><i class="fa-solid fa-phone" style="color:var(--success);"></i> ${p.mason_phone || 'N/A'} ${p.mason_whatsapp ? `<a href="https://wa.me/${p.mason_whatsapp.replace(/\D/g, '')}" target="_blank" style="color:#25D366;margin-left:0.5rem;"><i class="fa-brands fa-whatsapp"></i></a>` : ''}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

async function refreshWorkerProjects() {
  const loc = document.getElementById('workerSearchLoc').value;
  const container = document.getElementById('workerActiveProjects');
  container.innerHTML = '<div class="loading-spinner"></div>';

  try {
    const res = await fetch(`${API_URL}/projects/active/list?location=${encodeURIComponent(loc)}`);
    const projects = await res.json();

    if (projects.length === 0) {
      container.innerHTML = '<div class="empty-state" style="padding:1rem;"><p>No active projects found.</p></div>';
      return;
    }

    container.innerHTML = projects.map(p => `
      <div class="worker-row" style="flex-direction:column;align-items:stretch;gap:0.5rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong><i class="fa-solid fa-trowel-bricks" style="color:var(--primary);"></i> ${p.category}</strong>
          <span class="badge badge-active">Active</span>
        </div>
        <div style="font-size:0.85rem;color:var(--dark-500);">
          <div><i class="fa-solid fa-location-dot"></i> ${p.work_location || 'Unknown'}</div>
          <div><i class="fa-solid fa-helmet-safety"></i> Mason: ${p.mason_name || 'Unknown'}</div>
          <div><i class="fa-solid fa-phone" style="color:var(--success);"></i> ${p.mason_phone || 'N/A'} ${p.mason_whatsapp ? `<a href="https://wa.me/${p.mason_whatsapp.replace(/\D/g, '')}" target="_blank" style="color:#25D366;margin-left:0.5rem;"><i class="fa-brands fa-whatsapp"></i></a>` : ''}</div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = '<p>Error loading projects</p>';
  }
}

// ==================== REVIEWS & RATINGS ====================
function rateUser(targetId, projectId, roleName) {
  showModal(`
    <h3 class="modal-title"><i class="fa-solid fa-star" style="color:var(--accent);"></i> Rate ${roleName}</h3>
    <div class="form-group">
      <label class="form-label">Your Rating</label>
      <div class="star-rating" id="starRating">
        <input type="radio" name="rating" value="5" id="star5"><label for="star5"><i class="fa-solid fa-star"></i></label>
        <input type="radio" name="rating" value="4" id="star4"><label for="star4"><i class="fa-solid fa-star"></i></label>
        <input type="radio" name="rating" value="3" id="star3"><label for="star3"><i class="fa-solid fa-star"></i></label>
        <input type="radio" name="rating" value="2" id="star2"><label for="star2"><i class="fa-solid fa-star"></i></label>
        <input type="radio" name="rating" value="1" id="star1" checked><label for="star1"><i class="fa-solid fa-star"></i></label>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Your Review</label>
      <textarea class="form-control" id="reviewComment" rows="3" placeholder="Share your experience with this ${roleName.toLowerCase()}..."></textarea>
    </div>
    <button class="btn btn-primary btn-full" onclick="submitReview(${targetId}, ${projectId || null})">
      <i class="fa-solid fa-paper-plane"></i> Submit Review
    </button>
    <p style="font-size:0.75rem;color:var(--dark-400);margin-top:0.75rem;text-align:center;">
      <i class="fa-solid fa-globe"></i> This review will be visible to all users
    </p>
  `);
}

async function submitReview(targetId, projectId) {
  const ratingInput = document.querySelector('input[name="rating"]:checked');
  const comment = document.getElementById('reviewComment').value;

  if (!ratingInput) {
    showToast('Please select a rating', 'warning');
    return;
  }

  try {
    await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from_id: currentUser.id,
        to_id: targetId,
        project_id: projectId,
        rating: parseInt(ratingInput.value),
        comment
      })
    });
    hideModal();
    showToast('Review submitted! Thank you.', 'success');

    // Refresh current page
    route();
  } catch (err) {
    showToast('Error submitting review', 'error');
  }
}

// View reviews for any user (visible to everyone)
async function viewUserReviews(userId, name) {
  try {
    const res = await fetch(`${API_URL}/reviews/user/${userId}`);
    const reviews = await res.json();

    let html = `<h3 class="modal-title"><i class="fa-solid fa-comments" style="color:var(--primary);"></i> Reviews for ${name}</h3>`;

    if (reviews.length === 0) {
      html += '<div class="empty-state" style="padding:1.5rem;"><i class="fa-solid fa-comments"></i><p>No reviews yet.</p></div>';
    } else {
      // Calculate average
      const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
      html += `
        <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem;padding:1rem;background:var(--accent-light);border-radius:var(--radius-md);">
          <div style="font-size:2.5rem;font-weight:900;color:#92400E;">${avg.toFixed(1)}</div>
          <div>
            <div style="color:var(--accent);">${'★'.repeat(Math.round(avg))}${'☆'.repeat(5 - Math.round(avg))}</div>
            <div style="font-size:0.85rem;color:#92400E;font-weight:600;">${reviews.length} total review(s)</div>
          </div>
        </div>
      `;

      html += '<div style="max-height:400px;overflow-y:auto;padding-right:0.5rem;">';
      html += reviews.map(r => `
        <div class="review-item">
          <div class="review-header">
            <div>
              <span class="review-author">${r.reviewer_name}</span>
              <span class="nav-role-tag role-${r.reviewer_role}" style="margin-left:0.5rem;">${r.reviewer_role}</span>
            </div>
            <div class="rating-badge" style="cursor:default;">
              <i class="fa-solid fa-star"></i> ${r.rating}
            </div>
          </div>
          <div class="review-comment">"${r.comment || 'No comment provided'}"</div>
          <div class="review-date">${new Date(r.created_at).toLocaleDateString()}</div>
        </div>
      `).join('');
      html += '</div>';
    }

    showModal(html);
  } catch (err) {
    showToast('Error loading reviews', 'error');
  }
}
