const STORAGE_KEY = 'kb_profiles';

function readAllProfiles() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

export function getProfileKey(user) {
  if (!user) return '';
  if (user.email) return `email:${String(user.email).toLowerCase().trim()}`;
  if (user.id != null) return `id:${user.id}`;
  return '';
}

export function loadUserProfile(user) {
  if (!user) return null;
  const all = readAllProfiles();
  const byEmail = user.email ? all[`email:${String(user.email).toLowerCase().trim()}`] : null;
  const byId = user.id != null ? all[`id:${user.id}`] : null;
  const saved = byEmail || byId || {};
  return {
    name: saved.name ?? user.name ?? '',
    age: saved.age ?? '',
    email: user.email ?? '',
    favoriteTeam: saved.favoriteTeam ?? '',
    bio: saved.bio ?? '',
    updatedAt: saved.updatedAt ?? null,
  };
}

export function saveUserProfile(user, profileData) {
  if (!user) return null;
  const all = readAllProfiles();
  const record = {
    id: user.id ?? null,
    email: user.email ?? '',
    name: String(profileData.name || user.name || '').trim(),
    age: String(profileData.age ?? '').trim(),
    favoriteTeam: String(profileData.favoriteTeam || '').trim(),
    bio: String(profileData.bio || '').trim(),
    updatedAt: new Date().toISOString(),
  };

  if (user.email) {
    all[`email:${String(user.email).toLowerCase().trim()}`] = record;
  }
  if (user.id != null) {
    all[`id:${user.id}`] = record;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Gracefully ignore storage quota / privacy mode errors
  }
  return record;
}

export function lookupChatUserProfile(message, currentUser) {
  const all = readAllProfiles();
  const fromId = message.user_id != null ? all[`id:${message.user_id}`] : null;
  const isCurrentUser =
    currentUser &&
    ((currentUser.id != null && message.user_id === currentUser.id) ||
      (currentUser.name && message.user_name === currentUser.name));
  const fromCurrent = isCurrentUser ? loadUserProfile(currentUser) : null;
  const found = fromId || fromCurrent;

  return {
    name: found?.name || message.user_name || 'Cricket Fan',
    age: found?.age || '',
    favoriteTeam: found?.favoriteTeam || '',
    bio: found?.bio || '',
  };
}
