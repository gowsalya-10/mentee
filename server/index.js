import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/menteedesk';
const jwtSecret = process.env.JWT_SECRET || 'menteedesk-development-secret';
const port = Number(process.env.PORT || 3001);
const app = express();

app.use(express.json({ limit: '1mb' }));

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  course: { type: String, default: '' },
  semester: { type: String, default: '' },
}, { timestamps: true });

const subjectSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  code: { type: String, default: '' },
  faculty: { type: String, default: '' },
  color: { type: String, default: '#c9481f' },
}, { timestamps: true });

const assignmentSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  subjectId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  dueAt: { type: String, default: '' },
  priority: { type: String, default: 'Medium' },
  status: { type: String, default: 'Pending' },
  attachmentUrl: { type: String, default: '' },
  submittedAt: { type: String, default: null },
  submissionLink: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { timestamps: true, strict: false });

const settingsSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  defaultView: { type: String, default: 'calendar' },
  reminderDays: { type: Number, default: 2 },
  inAppAlerts: { type: Boolean, default: true },
  emailReminders: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Subject = mongoose.model('Subject', subjectSchema);
const Assignment = mongoose.model('Assignment', assignmentSchema);
const Settings = mongoose.model('Settings', settingsSchema);

function publicUser(user) {
  const value = user.toObject ? user.toObject() : { ...user };
  delete value.password;
  value.id = value._id?.toString();
  delete value._id;
  delete value.__v;
  return value;
}

function publicRecord(record) {
  const value = record.toObject ? record.toObject() : { ...record };
  value.id = value._id?.toString();
  delete value._id;
  delete value.__v;
  return value;
}

function tokenFor(user) {
  return jwt.sign({ sub: user._id.toString() }, jwtSecret, { expiresIn: '7d' });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please sign in again.' });
  try {
    req.userId = jwt.verify(token, jwtSecret).sub;
    next();
  } catch {
    res.status(401).json({ error: 'Please sign in again.' });
  }
}

async function seedFor(userId) {
  const now = Date.now();
  const at = (days, hour = 17, min = 0) => {
    const date = new Date(now + days * 86400000);
    date.setHours(hour, min, 0, 0);
    return date.toISOString();
  };
  const subject = (name, code, faculty, color) => ({ userId, name, code, faculty, color });
  const subjects = await Subject.insertMany([
    subject('Data Structures', 'CS301', 'Dr. Meera Nair', '#c9481f'),
    subject('Operating Systems', 'CS304', 'Prof. Arun Kumar', '#2f6fdb'),
    subject('Database Systems', 'CS306', 'Dr. Lakshmi Iyer', '#1f7a74'),
    subject('Discrete Mathematics', 'MA210', 'Prof. Sanjay Rao', '#8a4fd1'),
  ]);
  const [ds, os, db, ma] = subjects;
  const assignment = (s, title, description, dueAt, priority, status, extra = {}) => ({
    userId, subjectId: s._id.toString(), title, description, dueAt, priority, status,
    attachmentUrl: '', submittedAt: null, submissionLink: '', notes: '', ...extra,
  });
  await Assignment.insertMany([
    assignment(ds, 'Binary tree traversal lab', 'Implement in-order, pre-order and post-order traversal with tests.', at(0, 23, 59), 'High', 'In Progress'),
    assignment(ds, 'Graph algorithms worksheet', 'BFS, DFS and Dijkstra problems 1–8.', at(3, 10), 'Medium', 'Pending'),
    assignment(ds, 'Hashing mini-project', 'Build a hash map with chaining and open addressing.', at(-6, 17), 'Medium', 'Submitted', { submittedAt: at(-7, 20), submissionLink: 'https://example.com/hashing-repo', notes: 'Submitted via the course portal.' }),
    assignment(os, 'Process scheduling report', 'Compare FCFS, SJF and Round Robin on the given workload.', at(2, 12), 'High', 'Pending'),
    assignment(os, 'Deadlock case study', 'One-page case study with a resource allocation graph.', at(-1, 9), 'Medium', 'Pending'),
    assignment(os, 'Memory management quiz prep', 'Paging and segmentation notes.', at(6, 15), 'Low', 'Pending'),
    assignment(db, 'ER diagram for library system', 'Draw the ER diagram and convert it to a relational schema.', at(1, 16), 'High', 'In Progress'),
    assignment(db, 'SQL joins practice set', '20 queries on the sample university database.', at(-10, 18), 'Low', 'Submitted', { submittedAt: at(-9, 10), notes: 'Submitted a day late with a note to the faculty.' }),
    assignment(db, 'Normalization assignment', 'Normalize the given tables to 3NF and BCNF.', at(9, 11), 'Medium', 'Pending'),
    assignment(ma, 'Propositional logic problems', 'Truth tables and proofs, chapter 3.', at(4, 14), 'Medium', 'Pending'),
    assignment(ma, 'Set theory assignment', 'Relations, functions and cardinality.', at(-3, 12), 'Low', 'Submitted', { submittedAt: at(-4, 8), notes: 'Handwritten, scanned and uploaded.' }),
  ]);
}

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim();
    const password = String(req.body.password || '');
    if (name.length < 2) return res.status(400).json({ error: 'Enter your name.' });
    if (!email) return res.status(400).json({ error: 'Enter a valid email.' });
    if (password.length < 8) return res.status(400).json({ error: 'Use at least 8 characters.' });
    if (await User.exists({ email })) return res.status(409).json({ error: 'An account with this email already exists.' });
    const user = await User.create({
      name, email, password: await bcrypt.hash(password, 10),
      course: String(req.body.course || '').trim(), semester: req.body.semester || '',
    });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

app.post('/api/auth/email-exists', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    res.json({ exists: Boolean(await User.exists({ email })) });
  } catch (error) { next(error); }
});

app.post('/api/auth/reset-password', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'No account found with that email.' });
    user.password = await bcrypt.hash(String(req.body.password || ''), 10);
    await user.save();
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.post('/api/auth/demo', async (req, res, next) => {
  try {
    const email = 'demo@menteedesk.app';
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: 'Demo Student', email, password: await bcrypt.hash('demo1234', 10),
        course: 'B.Tech Computer Science', semester: '5',
      });
    }
    const userId = user._id.toString();
    if (!(await Subject.exists({ userId }))) await seedFor(userId);
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ error: 'Please sign in again.' });
    res.json(publicUser(user));
  } catch (error) { next(error); }
});

app.patch('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    if (req.body.name !== undefined) user.name = String(req.body.name).trim();
    if (req.body.course !== undefined) user.course = String(req.body.course).trim();
    if (req.body.semester !== undefined) user.semester = req.body.semester;
    await user.save();
    res.json(publicUser(user));
  } catch (error) { next(error); }
});

function addCrudRoutes(collectionName, route) {
  app.get(`/api/${route}`, requireAuth, async (req, res, next) => {
    try {
      const records = await collectionName.find({ userId: req.userId }).sort({ createdAt: 1 });
      res.json(records.map(publicRecord));
    } catch (error) { next(error); }
  });
  app.post(`/api/${route}`, requireAuth, async (req, res, next) => {
    try {
      const record = await collectionName.create({ ...req.body, userId: req.userId });
      res.status(201).json(publicRecord(record));
    } catch (error) { next(error); }
  });
  app.patch(`/api/${route}/:id`, requireAuth, async (req, res, next) => {
    try {
      const record = await collectionName.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        { $set: req.body },
        { new: true, runValidators: true },
      );
      if (!record) return res.status(404).json({ error: 'Not found.' });
      res.json(publicRecord(record));
    } catch (error) { next(error); }
  });
  app.delete(`/api/${route}/:id`, requireAuth, async (req, res, next) => {
    try {
      const record = await collectionName.findOneAndDelete({ _id: req.params.id, userId: req.userId });
      if (!record) return res.status(404).json({ error: 'Not found.' });
      if (collectionName === Subject) {
        await Assignment.deleteMany({ userId: req.userId, subjectId: req.params.id });
      }
      res.status(204).end();
    } catch (error) { next(error); }
  });
}

addCrudRoutes(Subject, 'subjects');
addCrudRoutes(Assignment, 'assignments');

const defaultSettings = { defaultView: 'calendar', reminderDays: 2, inAppAlerts: true, emailReminders: false };

app.get('/api/settings', requireAuth, async (req, res, next) => {
  try {
    const settings = await Settings.findOne({ userId: req.userId });
    res.json(settings ? {
      defaultView: settings.defaultView,
      reminderDays: settings.reminderDays,
      inAppAlerts: settings.inAppAlerts,
      emailReminders: settings.emailReminders,
    } : defaultSettings);
  } catch (error) { next(error); }
});

app.put('/api/settings', requireAuth, async (req, res, next) => {
  try {
    const settings = await Settings.findOneAndUpdate(
      { userId: req.userId },
      { $set: { ...defaultSettings, ...req.body, userId: req.userId } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    res.json({
      defaultView: settings.defaultView,
      reminderDays: settings.reminderDays,
      inAppAlerts: settings.inAppAlerts,
      emailReminders: settings.emailReminders,
    });
  } catch (error) { next(error); }
});

app.get('/api/data/export', requireAuth, async (req, res, next) => {
  try {
    const subjects = await Subject.find({ userId: req.userId });
    const assignments = await Assignment.find({ userId: req.userId });
    res.json({
      exportedAt: new Date().toISOString(),
      subjects: subjects.map(publicRecord),
      assignments: assignments.map(publicRecord),
    });
  } catch (error) { next(error); }
});

app.delete('/api/data/wipe', requireAuth, async (req, res, next) => {
  try {
    await Subject.deleteMany({ userId: req.userId });
    await Assignment.deleteMany({ userId: req.userId });
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.post('/api/data/sample', requireAuth, async (req, res, next) => {
  try {
    await seedFor(req.userId);
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));

app.use((error, req, res, next) => {
  if (error.name === 'CastError') return res.status(404).json({ error: 'Not found.' });
  if (error.code === 11000) return res.status(409).json({ error: 'An account with this email already exists.' });
  console.error(error);
  res.status(500).json({ error: 'Internal server error.' });
});

async function start() {
  try {
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
    app.listen(port, '0.0.0.0', () => {
      console.log(`MenteeDesk API listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
}

start();
