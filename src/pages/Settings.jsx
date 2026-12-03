import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { data as dataApi } from '../lib/api.js';
import { useDocumentTitle } from '../lib/hooks.js';

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

function Switch({ checked, onChange, label, hint }) {
  return (
    <label className="switch-row">
      <span>
        <strong>{label}</strong>
        {hint && <small className="muted">{hint}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i className="switch" aria-hidden="true" />
    </label>
  );
}

export default function Settings() {
  useDocumentTitle('Settings');
  const { user, updateProfile } = useAuth();
  const { settings, saveSettings, loadSample, wipeAll } = useData();
  const { mode, setMode } = useTheme();
  const toast = useToast();

  const [profile, setProfile] = useState({ name: user?.name || '', course: user?.course || '', semester: user?.semester || '' });
  const [profileBusy, setProfileBusy] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wiping, setWiping] = useState(false);

  const setP = (k) => (e) => setProfile((p) => ({ ...p, [k]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) return toast.error('Enter your name.');
    setProfileBusy(true);
    try {
      await updateProfile(profile);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProfileBusy(false);
    }
  };

  const change = async (patch, message = 'Saved.') => {
    try {
      await saveSettings(patch);
      toast.success(message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const exportData = async () => {
    const dump = await dataApi.exportAll();
    const url = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'menteedesk-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const doWipe = async () => {
    setWiping(true);
    try {
      await wipeAll();
      toast.success('All subjects and assignments deleted.');
      setConfirmWipe(false);
    } finally {
      setWiping(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Module 7</p>
          <h1>Settings</h1>
          <p className="muted">Your profile, appearance and reminders.</p>
        </div>
      </header>

      <div className="settings-grid">
        <section className="card">
          <div className="card-head">
            <h2>Profile</h2>
          </div>
          <form className="form" onSubmit={saveProfile}>
            <label className="field">
              <span>Full name</span>
              <input value={profile.name} onChange={setP('name')} autoComplete="name" />
            </label>
            <label className="field">
              <span>Email</span>
              <input value={user?.email || ''} disabled />
            </label>
            <div className="row-2 row-2-wide-left">
              <label className="field">
                <span>Course</span>
                <input value={profile.course} onChange={setP('course')} placeholder="B.Tech CSE" />
              </label>
              <label className="field">
                <span>Semester</span>
                <select value={profile.semester} onChange={setP('semester')}>
                  <option value="">—</option>
                  {SEMESTERS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <div>
              <button type="submit" className="btn btn-primary" disabled={profileBusy}>
                {profileBusy ? 'Saving…' : 'Save profile'}
              </button>
            </div>
          </form>
        </section>

        <div className="stack">
          <section className="card">
            <div className="card-head">
              <h2>Appearance</h2>
            </div>
            <div className="seg seg-left" role="radiogroup" aria-label="Theme">
              {[
                ['light', 'Light'],
                ['dark', 'Dark'],
                ['system', 'System'],
              ].map(([k, label]) => (
                <button key={k} type="button" role="radio" aria-checked={mode === k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>
                  {label}
                </button>
              ))}
            </div>
            <label className="field mt">
              <span>Default deadlines view</span>
              <select value={settings.defaultView} onChange={(e) => change({ defaultView: e.target.value })}>
                <option value="calendar">Calendar</option>
                <option value="timeline">Timeline</option>
              </select>
            </label>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Reminders</h2>
            </div>
            <Switch checked={settings.inAppAlerts} onChange={(v) => change({ inAppAlerts: v })} label="In-app alerts" hint="Show upcoming and overdue work in the bell." />
            <Switch checked={settings.emailReminders} onChange={(v) => change({ emailReminders: v })} label="Email reminders" hint="Needs the backend to send mail. Your choice is saved for later." />
            <label className="field mt">
              <span>Remind me before the deadline</span>
              <select value={settings.reminderDays} onChange={(e) => change({ reminderDays: Number(e.target.value) })}>
                {[1, 2, 3, 5, 7].map((d) => (
                  <option key={d} value={d}>
                    {d} day{d > 1 ? 's' : ''} before
                  </option>
                ))}
              </select>
            </label>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Your data</h2>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-ghost" onClick={exportData}>
                Export JSON
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={async () => {
                  await loadSample();
                  toast.success('Sample data added.');
                }}
              >
                Add sample data
              </button>
              <button type="button" className="btn btn-ghost danger" onClick={() => setConfirmWipe(true)}>
                Delete all data
              </button>
            </div>
          </section>
        </div>
      </div>

      {confirmWipe && (
        <ConfirmDialog
          title="Delete all data?"
          message="Every subject and assignment on this account will be removed. This can’t be undone."
          confirmLabel="Delete everything"
          onConfirm={doWipe}
          onCancel={() => setConfirmWipe(false)}
          busy={wiping}
        />
      )}
    </>
  );
}
