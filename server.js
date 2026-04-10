const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Ensure uploads directories exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
const portfolioDir = path.join(__dirname, 'public', 'uploads', 'portfolio');
const updatesDir = path.join(__dirname, 'public', 'uploads', 'updates');
[uploadsDir, portfolioDir, updatesDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Route to correct subfolder based on field name
    if (req.route && req.route.path.includes('portfolio')) {
      cb(null, portfolioDir);
    } else {
      cb(null, updatesDir);
    }
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==================== JSON DATABASE ====================
const dbFile = path.join(__dirname, 'app_data.json');
let db = {
  users: [],
  mason_details: [],
  worker_details: [],
  projects: [],
  updates: [],
  reviews: [],
  portfolio: [] // mason work photos
};

if (fs.existsSync(dbFile)) {
  try {
    db = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    // Ensure new tables exist on old data
    if (!db.portfolio) db.portfolio = [];
  } catch(e) {
    console.error('Error reading database, creating new one');
    saveDb();
  }
} else {
  saveDb();
}

function saveDb() {
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}

function generateId(table) {
  return db[table].length > 0 ? Math.max(...db[table].map(item => item.id)) + 1 : 1;
}

function sanitizeUser(user) {
  const safe = { ...user };
  delete safe.password;
  return safe;
}

// ==================== WORK CATEGORIES & PROFESSIONS ====================
const WORK_CATEGORIES = [
  'Site Preparation', 'Foundation Work', 'Structural Work', 'Masonry Work',
  'Carpentry', 'Electrical Work', 'Plumbing', 'Flooring & Tiling',
  'Plastering & Finishing', 'Roofing', 'Interior Works', 'Exterior Works'
];

const PROFESSIONS = [
  'Mason', 'Carpenter', 'Electrician', 'Plumber', 'Welder', 'Painter',
  'Site Supervisor / Engineer'
];

// ==================== AUTH ROUTES ====================
app.post('/api/register', (req, res) => {
  const { role, name, phone, whatsapp, password, location, age, specializations, experience } = req.body;

  if (!name || !phone || !password || !role) {
    return res.status(400).json({ error: 'Name, phone, password & role are required' });
  }

  if (db.users.find(u => u.phone === phone)) {
    return res.status(400).json({ error: 'Phone number already registered' });
  }

  const userId = generateId('users');
  const user = {
    id: userId,
    role,
    name,
    phone,
    whatsapp: whatsapp || phone,
    password,
    location: location || '',
    created_at: new Date().toISOString()
  };
  db.users.push(user);

  if (role === 'mason') {
    db.mason_details.push({
      user_id: userId,
      age: parseInt(age) || 0,
      specializations: specializations || ['Mason'], // Array of specializations
      experience_years: parseInt(experience) || 0,
      rating: 0,
      review_count: 0,
      total_rating_sum: 0,
      team_size: 0,
      completed_projects: 0
    });
  } else if (role === 'worker') {
    db.worker_details.push({
      user_id: userId,
      experience_years: parseInt(experience) || 0,
      rating: 0,
      review_count: 0,
      total_rating_sum: 0,
      assigned_mason_id: null
    });
  }

  saveDb();
  res.json({ success: true, user: sanitizeUser(user) });
});

app.post('/api/login', (req, res) => {
  const { phone, password } = req.body;
  const user = db.users.find(u => u.phone === phone && u.password === password);
  if (user) {
    res.json({ success: true, user: sanitizeUser(user) });
  } else {
    res.status(401).json({ error: 'Invalid phone number or password' });
  }
});

// Get user profile
app.get('/api/user/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let details = {};
  if (user.role === 'mason') {
    details = db.mason_details.find(m => m.user_id === userId) || {};
  } else if (user.role === 'worker') {
    details = db.worker_details.find(w => w.user_id === userId) || {};
  }

  res.json({ ...sanitizeUser(user), ...details });
});

// ==================== MASON ROUTES ====================
app.get('/api/masons', (req, res) => {
  const { location, specialization } = req.query;

  let masons = db.users
    .filter(u => u.role === 'mason')
    .map(u => {
      const details = db.mason_details.find(m => m.user_id === u.id) || {};
      const portfolioCount = db.portfolio.filter(p => p.mason_id === u.id).length;
      return { ...sanitizeUser(u), ...details, portfolio_count: portfolioCount };
    });

  if (location) {
    masons = masons.filter(m =>
      m.location && m.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  if (specialization) {
    masons = masons.filter(m =>
      m.specializations && m.specializations.includes(specialization)
    );
  }

  // Sort by rating descending, then by review count
  masons.sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.review_count - a.review_count;
  });

  res.json(masons);
});

// Mason portfolio - add photos
app.post('/api/mason/portfolio', upload.single('photo'), (req, res) => {
  const { mason_id, caption, category } = req.body;
  if (!req.file) return res.status(400).json({ error: 'Photo is required' });

  const photoId = generateId('portfolio');
  db.portfolio.push({
    id: photoId,
    mason_id: parseInt(mason_id),
    image_url: '/uploads/portfolio/' + req.file.filename,
    caption: caption || '',
    category: category || 'General',
    created_at: new Date().toISOString()
  });
  saveDb();
  res.json({ success: true, photoId });
});

// Get mason portfolio
app.get('/api/mason/portfolio/:masonId', (req, res) => {
  const masonId = parseInt(req.params.masonId);
  const photos = db.portfolio
    .filter(p => p.mason_id === masonId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(photos);
});

// Delete portfolio photo
app.delete('/api/mason/portfolio/:photoId', (req, res) => {
  const photoId = parseInt(req.params.photoId);
  const photo = db.portfolio.find(p => p.id === photoId);
  if (photo) {
    // Delete file
    const filePath = path.join(__dirname, 'public', photo.image_url);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    db.portfolio = db.portfolio.filter(p => p.id !== photoId);
    saveDb();
  }
  res.json({ success: true });
});

// ==================== PROJECT ROUTES ====================
app.post('/api/projects', (req, res) => {
  const { owner_id, mason_id, category, description } = req.body;
  const projectId = generateId('projects');
  db.projects.push({
    id: projectId,
    owner_id: parseInt(owner_id),
    mason_id: parseInt(mason_id),
    category,
    description: description || '',
    status: 'pending',
    created_at: new Date().toISOString()
  });
  saveDb();
  res.json({ success: true, projectId });
});

// IMPORTANT: This route MUST come before /api/projects/:userId
// otherwise Express matches "active" as a userId parameter
app.get('/api/projects/active/list', (req, res) => {
  const { location } = req.query;
  let active = db.projects.filter(p => p.status !== 'completed');

  let results = active.map(p => {
    const owner = db.users.find(u => u.id === p.owner_id);
    const mason = db.users.find(u => u.id === p.mason_id);
    return {
      ...p,
      mason_name: mason?.name,
      mason_phone: mason?.phone,
      mason_whatsapp: mason?.whatsapp,
      work_location: owner?.location
    };
  });

  if (location) {
    results = results.filter(r =>
      r.work_location && r.work_location.toLowerCase().includes(location.toLowerCase())
    );
  }

  res.json(results);
});

app.get('/api/projects/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let userProjects = [];

  if (user.role === 'owner') {
    userProjects = db.projects
      .filter(p => p.owner_id === userId)
      .map(p => {
        const mason = db.users.find(u => u.id === p.mason_id);
        const masonDetails = db.mason_details.find(m => m.user_id === p.mason_id);
        const updateCount = db.updates.filter(u => u.project_id === p.id).length;
        return {
          ...p,
          mason_name: mason?.name,
          mason_phone: mason?.phone,
          mason_whatsapp: mason?.whatsapp,
          mason_rating: masonDetails?.rating || 0,
          update_count: updateCount
        };
      });
  } else if (user.role === 'mason') {
    userProjects = db.projects
      .filter(p => p.mason_id === userId)
      .map(p => {
        const owner = db.users.find(u => u.id === p.owner_id);
        const updateCount = db.updates.filter(u => u.project_id === p.id).length;
        return {
          ...p,
          owner_name: owner?.name,
          owner_phone: owner?.phone,
          owner_location: owner?.location,
          update_count: updateCount
        };
      });
  }

  userProjects.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(userProjects);
});

app.post('/api/projects/:projectId/status', (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const { status } = req.body;
  const project = db.projects.find(p => p.id === projectId);
  if (project) {
    project.status = status;
    if (status === 'completed') {
      project.completed_at = new Date().toISOString();
      // Update mason completed projects count
      const md = db.mason_details.find(m => m.user_id === project.mason_id);
      if (md) md.completed_projects = (md.completed_projects || 0) + 1;
    }
    saveDb();
  }
  res.json({ success: true });
});

// ==================== DAILY UPDATES ====================
app.post('/api/updates', upload.single('photo'), (req, res) => {
  const { project_id, description } = req.body;
  const updateId = generateId('updates');
  const imageUrl = req.file ? '/uploads/updates/' + req.file.filename : null;
  db.updates.push({
    id: updateId,
    project_id: parseInt(project_id),
    description,
    image_url: imageUrl,
    created_at: new Date().toISOString()
  });
  saveDb();
  res.json({ success: true, updateId });
});

app.get('/api/updates/:projectId', (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const projUpdates = db.updates
    .filter(u => u.project_id === projectId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(projUpdates);
});

// ==================== REVIEWS & RATINGS ====================
// Get all reviews for a user (visible to everyone)
app.get('/api/reviews/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userReviews = db.reviews
    .filter(r => r.to_id === userId)
    .map(r => {
      const fromUser = db.users.find(u => u.id === r.from_id);
      return {
        ...r,
        reviewer_name: fromUser ? fromUser.name : 'Unknown',
        reviewer_role: fromUser ? fromUser.role : 'unknown'
      };
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  res.json(userReviews);
});

// Submit review - allowed anytime, not just after completion
app.post('/api/reviews', (req, res) => {
  const { from_id, to_id, project_id, rating, comment } = req.body;

  if (!from_id || !to_id || !rating) {
    return res.status(400).json({ error: 'from_id, to_id, and rating are required' });
  }

  db.reviews.push({
    id: generateId('reviews'),
    from_id: parseInt(from_id),
    to_id: parseInt(to_id),
    project_id: project_id ? parseInt(project_id) : null,
    rating: parseInt(rating),
    comment: comment || '',
    created_at: new Date().toISOString()
  });

  // Recalculate rating for target user
  const toUser = db.users.find(u => u.id === parseInt(to_id));
  if (toUser) {
    const allReviews = db.reviews.filter(r => r.to_id === parseInt(to_id));
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    if (toUser.role === 'mason') {
      const md = db.mason_details.find(m => m.user_id === parseInt(to_id));
      if (md) {
        md.rating = Math.round(avgRating * 10) / 10;
        md.review_count = allReviews.length;
        md.total_rating_sum = allReviews.reduce((sum, r) => sum + r.rating, 0);
      }
    } else if (toUser.role === 'worker') {
      const wd = db.worker_details.find(w => w.user_id === parseInt(to_id));
      if (wd) {
        wd.rating = Math.round(avgRating * 10) / 10;
        wd.review_count = allReviews.length;
        wd.total_rating_sum = allReviews.reduce((sum, r) => sum + r.rating, 0);

        // ===== AUTO-PROMOTION LOGIC =====
        // Workers with 4.5+ rating, 5+ reviews, 2+ years experience become masons
        if (wd.rating >= 4.5 && wd.review_count >= 5 && wd.experience_years >= 2) {
          console.log(`🎉 PROMOTION: Worker ${toUser.name} (ID:${toUser.id}) promoted to Mason!`);
          toUser.role = 'mason';
          db.mason_details.push({
            user_id: parseInt(to_id),
            age: 0,
            specializations: ['Mason'], // Default
            experience_years: wd.experience_years,
            rating: wd.rating,
            review_count: wd.review_count,
            total_rating_sum: wd.total_rating_sum,
            team_size: 0,
            completed_projects: 0,
            promoted_from_worker: true,
            promoted_at: new Date().toISOString()
          });
          // Remove from worker details
          db.worker_details = db.worker_details.filter(w => w.user_id !== parseInt(to_id));
        }
      }
    }
  }

  saveDb();
  res.json({ success: true });
});

// ==================== WORKER ROUTES ====================
app.get('/api/workers/my/:masonId', (req, res) => {
  const masonId = parseInt(req.params.masonId);
  const workers = db.worker_details
    .filter(w => w.assigned_mason_id === masonId)
    .map(w => {
      const u = db.users.find(u => u.id === w.user_id);
      return u ? { ...sanitizeUser(u), ...w } : null;
    })
    .filter(Boolean);
  res.json(workers);
});

app.get('/api/workers/details/:workerId', (req, res) => {
  const workerId = parseInt(req.params.workerId);
  let wd = db.worker_details.find(w => w.user_id === workerId);
  if (!wd) return res.status(404).json({ error: 'Worker not found' });

  wd = { ...wd };

  if (wd.assigned_mason_id) {
    const mason = db.users.find(u => u.id === wd.assigned_mason_id);
    if (mason) {
      wd.mason_name = mason.name;
      wd.mason_phone = mason.phone;
      wd.mason_whatsapp = mason.whatsapp;
      wd.mason_location = mason.location;
    }
  }

  res.json(wd);
});

app.post('/api/workers/assign', (req, res) => {
  const { worker_id, mason_id } = req.body;
  const wd = db.worker_details.find(w => w.user_id === parseInt(worker_id));
  if (wd) {
    wd.assigned_mason_id = parseInt(mason_id);

    // Update mason team size
    const md = db.mason_details.find(m => m.user_id === parseInt(mason_id));
    if (md) {
      md.team_size = db.worker_details.filter(w => w.assigned_mason_id === parseInt(mason_id)).length;
    }
    saveDb();
  }
  res.json({ success: true });
});

app.post('/api/workers/release', (req, res) => {
  const { worker_id, mason_id } = req.body;
  const wd = db.worker_details.find(w => w.user_id === parseInt(worker_id));
  if (wd && wd.assigned_mason_id === parseInt(mason_id)) {
    wd.assigned_mason_id = null;

    // Update mason team size
    const md = db.mason_details.find(m => m.user_id === parseInt(mason_id));
    if (md) {
      md.team_size = db.worker_details.filter(w => w.assigned_mason_id === parseInt(mason_id)).length;
    }
    saveDb();
  }
  res.json({ success: true });
});

app.get('/api/workers/unassigned', (req, res) => {
  const { location } = req.query;
  let workers = db.worker_details
    .filter(w => w.assigned_mason_id === null)
    .map(w => {
      const u = db.users.find(u => u.id === w.user_id);
      return u ? { ...sanitizeUser(u), ...w } : null;
    })
    .filter(Boolean);

  if (location) {
    workers = workers.filter(w =>
      w.location && w.location.toLowerCase().includes(location.toLowerCase())
    );
  }

  workers.sort((a, b) => b.rating - a.rating);
  res.json(workers);
});

// ==================== STATS ====================
app.get('/api/stats', (req, res) => {
  res.json({
    total_masons: db.users.filter(u => u.role === 'mason').length,
    total_workers: db.users.filter(u => u.role === 'worker').length,
    total_owners: db.users.filter(u => u.role === 'owner').length,
    total_projects: db.projects.length,
    active_projects: db.projects.filter(p => p.status !== 'completed').length,
    completed_projects: db.projects.filter(p => p.status === 'completed').length,
    total_reviews: db.reviews.length
  });
});

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🏗️  BuildMate Pro Server running at http://localhost:${PORT}\n`);
});
