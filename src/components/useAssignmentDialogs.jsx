import { useCallback, useState } from 'react';
import AssignmentForm from './AssignmentForm.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

/**
 * Shared add / edit / delete / status logic for any page that lists assignments.
 * Render `dialogs` once somewhere in the page.
 */
export default function useAssignmentDialogs({ defaultSubjectId } = {}) {
  const { subjects, addAssignment, editAssignment, deleteAssignment, setStatus } = useData();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | assignment
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const openAdd = useCallback(() => setEditing('new'), []);
  const openEdit = useCallback((a) => setEditing(a), []);
  const askDelete = useCallback((a) => setDeleting(a), []);

  const changeStatus = useCallback(
    async (a, status) => {
      try {
        await setStatus(a.id, status);
        toast.success(status === 'Submitted' ? `“${a.title}” marked as submitted.` : `Status set to ${status}.`);
      } catch (e) {
        toast.error(e.message);
      }
    },
    [setStatus, toast]
  );

  const save = async (payload) => {
    if (editing === 'new') {
      const patch = { ...payload };
      if (patch.status === 'Submitted') patch.submittedAt = new Date().toISOString();
      await addAssignment({ ...patch, submittedAt: patch.submittedAt || null, submissionLink: '', notes: '' });
      toast.success('Assignment added.');
    } else {
      const patch = { ...payload };
      if (patch.status === 'Submitted') patch.submittedAt = editing.submittedAt || new Date().toISOString();
      else patch.submittedAt = null;
      await editAssignment(editing.id, patch);
      toast.success('Assignment updated.');
    }
    setEditing(null);
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteAssignment(deleting.id);
      toast.success('Assignment deleted.');
      setDeleting(null);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const dialogs = (
    <>
      {editing && (
        <AssignmentForm
          initial={editing === 'new' ? null : editing}
          subjects={subjects}
          defaultSubjectId={defaultSubjectId}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete assignment?"
          message={`“${deleting.title}” will be removed permanently.`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
          busy={busy}
        />
      )}
    </>
  );

  return { openAdd, openEdit, askDelete, changeStatus, dialogs };
}
