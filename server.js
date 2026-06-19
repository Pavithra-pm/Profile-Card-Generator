const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/**
 * POST /api/profile
 * Accepts: { name, bio, imageUrl, jobTitle, location, twitter, github }
 * Returns: formatted profile card data
 */
app.post('/api/profile', (req, res) => {
  const { name, bio, imageUrl, jobTitle, location, twitter, github } = req.body;

  // Basic validation
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Name is required.' });
  }

  // Build the profile object (backend processing)
  const profile = {
    name: sanitize(name),
    initials: getInitials(name),
    bio: sanitize(bio) || 'No bio provided.',
    imageUrl: isValidUrl(imageUrl) ? imageUrl : null,
    jobTitle: sanitize(jobTitle) || null,
    location: sanitize(location) || null,
    twitter: sanitize(twitter) ? `https://twitter.com/${sanitize(twitter).replace('@', '')}` : null,
    github: sanitize(github) ? `https://github.com/${sanitize(github)}` : null,
    joinedDate: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    avatarColor: generateAvatarColor(name),
  };

  res.json({ success: true, profile });
});

// --- Helpers ---

function sanitize(str) {
  if (!str || typeof str !== 'string') return '';
  return str.trim().replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0].toUpperCase())
    .slice(0, 2)
    .join('');
}

function isValidUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function generateAvatarColor(name) {
  // Deterministic pastel color based on name characters
  const colors = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
    '#f97316', '#eab308', '#22c55e', '#14b8a6',
    '#3b82f6', '#06b6d4',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

app.listen(PORT, () => {
  console.log(`Profile Card Generator running at http://localhost:${PORT}`);
});
