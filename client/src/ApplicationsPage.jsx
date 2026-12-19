import { useEffect, useState } from 'react';
import { api } from './api.js';
import { safeExternalUrl } from './externalUrl.js';
import SiteHeader from './SiteHeader.jsx';

const statuses = ['saved', 'applied', 'assessment', 'interview', 'offer', 'rejected', 'withdrawn'];

function formatDate(value) {
  if (!value) return 'Not marked as applied';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError('');
    api.get('/v1/applications', { params: statusFilter ? { status: statusFilter } : {} })
      .then(({ data }) => { if (current) setApplications(data.applications); })
      .catch(() => { if (current) setError('We could not load your applications. Please refresh and try again.'); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [statusFilter]);

  async function updateApplication(application, updates) {
    setBusyId(application._id);
    setError('');
    try {
      const { data } = await api.patch(`/v1/applications/${application._id}`, updates);
      setApplications((current) => current
        .map((item) => item._id === application._id ? data.application : item)
        .filter((item) => !statusFilter || item.status === statusFilter));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not update this application. Please try again.');
    } finally {
      setBusyId('');
    }
  }

  function updateNotes(applicationId, notes) {
    setApplications((current) => current.map((item) => item._id === applicationId ? { ...item, notes } : item));
  }

  return (
    <main className="profile-layout">
      <SiteHeader />
      <section className="content-shell">
        <div className="section-heading">
          <div><p className="eyebrow">Your progress</p><h1>Application tracker</h1><p className="intro">Update each application as you move through the hiring process.</p></div>
          <label className="field status-filter"><span>Filter by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}</select></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading ? <p className="page-message compact-message" role="status">Loading your tracker…</p> : applications.length === 0 ? <p className="empty-state">No applications here yet. Browse opportunities to add one to your tracker.</p> : (
          <div className="application-list">
            {applications.map((application) => {
              const opportunity = application.opportunityId;
              const applyUrl = safeExternalUrl(opportunity?.applyUrl);
              const busy = busyId === application._id;
              return (
                <article className="application-card" key={application._id}>
                  <div className="application-heading">
                    <div><p className="company-name">{opportunity?.company || 'Opportunity unavailable'}</p><h2>{opportunity?.role || 'Position details unavailable'}</h2><p className="opportunity-location">{opportunity?.location} · Added {formatDate(application.createdAt)}</p></div>
                    {applyUrl && <a className="secondary-link" href={applyUrl} target="_blank" rel="noreferrer">Company site ↗</a>}
                  </div>
                  <div className="tracker-controls">
                    <label className="field"><span>Application status</span><select value={application.status} disabled={busy} onChange={(event) => updateApplication(application, { status: event.target.value })}>{statuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}</select></label>
                    <p className="applied-date">Applied: {formatDate(application.appliedAt)}</p>
                  </div>
                  <label className="field notes-field"><span>Notes</span><textarea value={application.notes || ''} onChange={(event) => updateNotes(application._id, event.target.value)} maxLength="2000" rows="3" placeholder="Add a reminder or interview note" /></label>
                  <div className="save-notes-row"><small>Notes save when you choose Save notes.</small><button className="secondary-button" type="button" disabled={busy} onClick={() => updateApplication(application, { notes: application.notes || '' })}>{busy ? 'Saving…' : 'Save notes'}</button></div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
