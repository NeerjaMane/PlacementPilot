import { useEffect, useState } from 'react';
import { api } from './api.js';
import SiteHeader from './SiteHeader.jsx';

const categories = [
  ['company_research', 'Company research'],
  ['technical_practice', 'Technical practice'],
  ['behavioral_practice', 'Behavioral practice'],
  ['mock_interview', 'Mock interview'],
  ['resume_review', 'Resume review'],
  ['other', 'Other'],
];

const categoryLabels = Object.fromEntries(categories);
const emptyForm = { title: '', category: 'technical_practice', dueDate: '', applicationId: '', notes: '' };

function formatDate(value) {
  if (!value) return 'No due date';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function toIsoDate(value) {
  return value ? new Date(`${value}T12:00:00.000Z`).toISOString() : null;
}

export default function InterviewPrepPage() {
  const [items, setItems] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [completedFilter, setCompletedFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError('');
    const params = {};
    if (completedFilter) params.completed = completedFilter;
    if (categoryFilter) params.category = categoryFilter;
    Promise.all([
      api.get('/v1/interview-prep', { params }),
      api.get('/v1/applications'),
    ]).then(([prepResponse, applicationResponse]) => {
      if (!current) return;
      setItems(prepResponse.data.items);
      setApplications(applicationResponse.data.applications);
    }).catch(() => {
      if (current) setError('We could not load your preparation checklist. Please refresh and try again.');
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [completedFilter, categoryFilter]);

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage('');
  }

  async function createItem(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/v1/interview-prep', {
        title: form.title,
        category: form.category,
        dueDate: toIsoDate(form.dueDate),
        applicationId: form.applicationId || null,
        notes: form.notes,
      });
      const matchesCurrentFilters = completedFilter !== 'true'
        && (!categoryFilter || categoryFilter === data.item.category);
      if (matchesCurrentFilters) setItems((current) => [data.item, ...current]);
      setForm(emptyForm);
      setMessage('Preparation task added.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not add this task. Check your entries and try again.');
    } finally {
      setSaving(false);
    }
  }

  async function updateItem(item, updates) {
    setBusyId(item._id);
    setError('');
    setMessage('');
    try {
      const { data } = await api.patch(`/v1/interview-prep/${item._id}`, updates);
      const updated = data.item;
      setItems((current) => current
        .map((currentItem) => currentItem._id === item._id ? updated : currentItem)
        .filter((currentItem) => {
          if (completedFilter === 'true' && !currentItem.completedAt) return false;
          if (completedFilter === 'false' && currentItem.completedAt) return false;
          return !categoryFilter || currentItem.category === categoryFilter;
        }));
      if (updates.notes !== undefined) setMessage('Notes saved.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not update this task. Please try again.');
    } finally {
      setBusyId('');
    }
  }

  async function removeItem(item) {
    setBusyId(item._id);
    setError('');
    try {
      await api.delete(`/v1/interview-prep/${item._id}`);
      setItems((current) => current.filter((currentItem) => currentItem._id !== item._id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not remove this task. Please try again.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <main className="profile-layout">
      <SiteHeader />
      <section className="content-shell">
        <div className="section-heading">
          <div><p className="eyebrow">Get ready with a plan</p><h1>Interview preparation</h1><p className="intro">Break preparation into small tasks and keep notes as you go.</p></div>
        </div>
        <section className="prep-create-card" aria-labelledby="prep-create-title">
          <h2 id="prep-create-title">Add a preparation task</h2>
          <form onSubmit={createItem}>
            <div className="prep-form-grid">
              <label className="field"><span>Task</span><input name="title" value={form.title} onChange={updateForm} placeholder="e.g. Practice array problems" minLength="2" maxLength="160" required /></label>
              <label className="field"><span>Category</span><select name="category" value={form.category} onChange={updateForm}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="field"><span>Due date (optional)</span><input name="dueDate" type="date" value={form.dueDate} onChange={updateForm} /></label>
              <label className="field"><span>Related application (optional)</span><select name="applicationId" value={form.applicationId} onChange={updateForm}><option value="">No application</option>{applications.map((application) => <option key={application._id} value={application._id}>{application.opportunityId?.company || 'Opportunity'} · {application.opportunityId?.role || 'Role'}</option>)}</select></label>
            </div>
            <label className="field"><span>Notes (optional)</span><textarea name="notes" value={form.notes} onChange={updateForm} rows="2" maxLength="2000" placeholder="Add a reminder or useful resource" /></label>
            <button className="primary-button save-button" type="submit" disabled={saving}>{saving ? 'Adding…' : 'Add task'}</button>
          </form>
        </section>

        <div className="prep-list-heading">
          <div><h2>Your checklist</h2><p className="results-caption">{loading ? 'Loading tasks…' : `${items.length} task${items.length === 1 ? '' : 's'} shown`}</p></div>
          <div className="prep-filters">
            <label className="field"><span>Completion</span><select value={completedFilter} onChange={(event) => setCompletedFilter(event.target.value)}><option value="">All tasks</option><option value="false">To do</option><option value="true">Completed</option></select></label>
            <label className="field"><span>Category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option value="">All categories</option>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          </div>
        </div>
        {message && <p className="form-success" role="status">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading ? <p className="page-message compact-message" role="status">Loading preparation tasks…</p> : items.length === 0 ? <p className="empty-state">No tasks match these filters. Add one above to get started.</p> : (
          <div className="prep-list">
            {items.map((item) => {
              const busy = busyId === item._id;
              const relatedOpportunity = item.applicationId?.opportunityId;
              return (
                <article className={`prep-item ${item.completedAt ? 'is-complete' : ''}`} key={item._id}>
                  <div className="prep-item-heading">
                    <label className="prep-complete-control"><input type="checkbox" checked={Boolean(item.completedAt)} disabled={busy} onChange={(event) => updateItem(item, { completed: event.target.checked, notes: item.notes || '' })} /><span className="sr-only">Mark {item.title} complete</span></label>
                    <div className="prep-item-copy"><span className="type-pill">{categoryLabels[item.category] || 'Other'}</span><h3>{item.title}</h3><p className="opportunity-location">Due: {formatDate(item.dueDate)}</p>{relatedOpportunity && <p className="related-application">For {relatedOpportunity.company} · {relatedOpportunity.role}</p>}</div>
                    <button className="text-button remove-task-button" type="button" disabled={busy} onClick={() => removeItem(item)}>{busy ? 'Working…' : 'Remove'}</button>
                  </div>
                  <label className="field prep-notes"><span>Notes</span><textarea value={item.notes || ''} onChange={(event) => setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, notes: event.target.value } : entry))} rows="2" maxLength="2000" placeholder="No notes yet" /></label>
                  <div className="prep-item-footer"><small>{item.completedAt ? `Completed ${formatDate(item.completedAt)}` : 'Not completed yet'}</small><button className="secondary-button" type="button" disabled={busy} onClick={() => updateItem(item, { notes: item.notes || '' })}>{busy ? 'Saving…' : 'Save notes'}</button></div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
