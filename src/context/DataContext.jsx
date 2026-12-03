import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { assignments as assignmentApi, data as dataApi, settings as settingsApi, subjects as subjectApi, DEFAULT_SETTINGS } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try {
      const [s, a, st] = await Promise.all([subjectApi.list(), assignmentApi.list(), settingsApi.get()]);
      setSubjects(s);
      setAssignments(a);
      setSettings(st);
    } catch {
      /* session expired or storage unavailable: show the empty state rather than spin forever */
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setSubjects([]);
      setAssignments([]);
      setSettings(DEFAULT_SETTINGS);
      setReady(false);
      return;
    }
    reload();
  }, [user, reload]);

  /* subjects */
  const addSubject = useCallback(async (payload) => {
    const rec = await subjectApi.create(payload);
    setSubjects((l) => [...l, rec]);
    return rec;
  }, []);
  const editSubject = useCallback(async (id, patch) => {
    const rec = await subjectApi.update(id, patch);
    setSubjects((l) => l.map((x) => (x.id === id ? rec : x)));
    return rec;
  }, []);
  const deleteSubject = useCallback(async (id) => {
    await subjectApi.remove(id);
    setSubjects((l) => l.filter((x) => x.id !== id));
    setAssignments((l) => l.filter((x) => x.subjectId !== id));
  }, []);

  /* assignments */
  const addAssignment = useCallback(async (payload) => {
    const rec = await assignmentApi.create(payload);
    setAssignments((l) => [...l, rec]);
    return rec;
  }, []);
  const editAssignment = useCallback(async (id, patch) => {
    const rec = await assignmentApi.update(id, patch);
    setAssignments((l) => l.map((x) => (x.id === id ? rec : x)));
    return rec;
  }, []);
  const deleteAssignment = useCallback(async (id) => {
    await assignmentApi.remove(id);
    setAssignments((l) => l.filter((x) => x.id !== id));
  }, []);

  /** Change status; stamps submittedAt when moving to Submitted and clears it when moving back. */
  const setStatus = useCallback(
    async (id, status) => {
      const current = assignments.find((a) => a.id === id);
      if (!current) return null;
      const patch = { status };
      if (status === 'Submitted') patch.submittedAt = current.submittedAt || new Date().toISOString();
      else patch.submittedAt = null;
      return editAssignment(id, patch);
    },
    [assignments, editAssignment]
  );

  /* settings */
  const saveSettings = useCallback(async (patch) => {
    const next = await settingsApi.save(patch);
    setSettings(next);
    return next;
  }, []);

  /* sample data / wipe */
  const loadSample = useCallback(async () => {
    await dataApi.loadSample();
    await reload();
  }, [reload]);
  const wipeAll = useCallback(async () => {
    await dataApi.wipe();
    await reload();
  }, [reload]);

  const subjectById = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s])), [subjects]);

  const value = useMemo(
    () => ({
      ready,
      subjects,
      assignments,
      settings,
      subjectById,
      addSubject,
      editSubject,
      deleteSubject,
      addAssignment,
      editAssignment,
      deleteAssignment,
      setStatus,
      saveSettings,
      loadSample,
      wipeAll,
    }),
    [ready, subjects, assignments, settings, subjectById, addSubject, editSubject, deleteSubject, addAssignment, editAssignment, deleteAssignment, setStatus, saveSettings, loadSample, wipeAll]
  );
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
