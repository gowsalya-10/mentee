const SESSION_KEY = 'menteedesk.token';

export const DEFAULT_SETTINGS = {
  defaultView: 'calendar', // calendar | timeline
  reminderDays: 2,
  inAppAlerts: true,
  emailReminders: false,
};

export class ApiError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const getToken = () => localStorage.getItem(SESSION_KEY);
const setToken = (token) => token
  ? localStorage.setItem(SESSION_KEY, token)
  : localStorage.removeItem(SESSION_KEY);

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`/api${path}`, { ...options, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(body.error || 'Request failed.', response.status);
  return body;
}

/* ------------------------------------------------------------------ auth */

export const auth = {
  async me() {
    if (!getToken()) return null;
    try {
      return await request('/auth/me');
    } catch (error) {
      if (error.status === 401) setToken(null);
      return null;
    }
  },

  async register({ name, email, password, course, semester }) {
    const result = await request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, course, semester }) });
    setToken(result.token);
    return result.user;
  },

  async login({ email, password }) {
    const result = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setToken(result.token);
    return result.user;
  },

  async logout() {
    setToken(null);
  },

  async updateProfile(patch) {
    return request('/auth/me', { method: 'PATCH', body: JSON.stringify(patch) });
  },

  async emailExists(email) {
    const result = await request('/auth/email-exists', { method: 'POST', body: JSON.stringify({ email }) });
    return result.exists;
  },

  async resetPassword({ email, password }) {
    await request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, password }) });
  },

  async demo() {
    const result = await request('/auth/demo', { method: 'POST' });
    setToken(result.token);
    return result.user;
  },
};

/* ----------------------------------------------------------- collections */

function collection(key) {
  const base = key === 'subjects' ? '/subjects' : '/assignments';
  return {
    async list() {
      return request(base);
    },
    async create(data) {
      return request(base, { method: 'POST', body: JSON.stringify(data) });
    },
    async update(recordId, patch) {
      return request(`${base}/${recordId}`, { method: 'PATCH', body: JSON.stringify(patch) });
    },
    async remove(recordId) {
      await request(`${base}/${recordId}`, { method: 'DELETE' });
    },
  };
}

const subjectCrud = collection('subjects');
export const subjects = {
  ...subjectCrud,
  async remove(subjectId) {
    await subjectCrud.remove(subjectId);
  },
};
export const assignments = collection('assignments');

/* -------------------------------------------------------------- settings */

export const settings = {
  async get() {
    return request('/settings');
  },
  async save(patch) {
    return request('/settings', { method: 'PUT', body: JSON.stringify(patch) });
  },
};

/* ------------------------------------------------------------------ data */

export const data = {
  async exportAll() {
    return request('/data/export');
  },
  async wipe() {
    await request('/data/wipe', { method: 'DELETE' });
  },
  async loadSample() {
    await request('/data/sample', { method: 'POST' });
  },
};
