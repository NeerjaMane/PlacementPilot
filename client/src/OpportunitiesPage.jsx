import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api.js';
import { safeExternalUrl } from './externalUrl.js';
import SiteHeader from './SiteHeader.jsx';
import EligibilityCheck from './EligibilityCheck.jsx';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function OpportunitiesPage() {
  const [filters, setFilters] = useState({ search: '', location: '', employmentType: '' });
  const [activeFilters, setActiveFilters] = useState({ page: 1, limit: 12 });
  const [opportunities, setOpportunities] = useState([]);
  const [tracking, setTracking] = useState({});
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError('');
    Promise.all([
      api.get('/v1/opportunities', { params: activeFilters }),
      api.get('/v1/applications'),
    ]).then(([opportunityResponse, applicationResponse]) => {
      if (!current) return;
      setOpportunities(opportunityResponse.data.opportunities);
      setPagination(opportunityResponse.data.pagination);
      const byOpportunity = {};
      applicationResponse.data.applications.forEach((application) => {
        byOpportunity[application.opportunityId?._id] = application;
      });
      setTracking(byOpportunity);
    }).catch(() => {
      if (current) setError('We could not load opportunities. Please refresh and try again.');
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [activeFilters]);

  function updateFilter(event) {
    setFilters((values) => ({ ...values, [event.target.name]: event.target.value }));
  }

  function applyFilters(event) {
    event.preventDefault();
    const nextFilters = { page: 1, limit: 12 };
    Object.entries(filters).forEach(([key, value]) => {
      if (value.trim()) nextFilters[key] = value.trim();
    });
    setActiveFilters(nextFilters);
  }

  async function trackOpportunity(opportunity, status) {
    setBusyId(opportunity._id);
    setError('');
    try {
      const existing = tracking[opportunity._id];
      const response = existing
        ? await api.patch(`/v1/applications/${existing._id}`, { status })
        : await api.post('/v1/applications', { opportunityId: opportunity._id, status });
      setTracking((items) => ({ ...items, [opportunity._id]: response.data.application }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not update your tracker. Please try again.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <main className="profile-layout">
      <SiteHeader />
      <section className="content-shell">
        <div className="section-heading">
          <div><p className="eyebrow">Find your next step</p><h1>Opportunities</h1><p className="intro">Search current roles and keep the ones you want to follow in your tracker.</p></div>
          <Link className="secondary-link" to="/applications">View my applications</Link>
        </div>
        <form className="filter-panel" onSubmit={applyFilters}>
          <label className="field"><span>Search company or role</span><input name="search" value={filters.search} onChange={updateFilter} placeholder="e.g. frontend, analytics" /></label>
          <label className="field"><span>Location</span><input name="location" value={filters.location} onChange={updateFilter} placeholder="City or remote" /></label>
          <label className="field"><span>Type</span><select name="employmentType" value={filters.employmentType} onChange={updateFilter}><option value="">All types</option><option>Full-time</option><option>Internship</option><option>Contract</option></select></label>
          <div className="filter-actions"><button className="primary-button" type="submit">Search</button><button className="text-button" type="button" onClick={() => { setFilters({ search: '', location: '', employmentType: '' }); setActiveFilters({ page: 1, limit: 12 }); }}>Clear</button></div>
        </form>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="results-caption">{loading ? 'Finding opportunities…' : `${pagination.total} opportunities found`}</div>
        {loading ? <p className="page-message compact-message" role="status">Loading opportunities…</p> : opportunities.length === 0 ? <p className="empty-state">No open opportunities match these filters. Try a broader search.</p> : (
          <div className="opportunity-list">
            {opportunities.map((opportunity) => {
              const application = tracking[opportunity._id];
              const applyUrl = safeExternalUrl(opportunity.applyUrl);
              const saved = application?.status === 'saved';
              const busy = busyId === opportunity._id;
              return (
                <article className="opportunity-card" key={opportunity._id}>
                  <div className="opportunity-topline"><span className="company-name">{opportunity.company}</span><span className="type-pill">{opportunity.employmentType}</span></div>
                  <h2>{opportunity.role}</h2>
                  <p className="opportunity-location">{opportunity.location} · Apply by {formatDate(opportunity.applicationDeadline)}</p>
                  <p className="opportunity-description">{opportunity.description}</p>
                  <div className="requirement-summary">
                    {opportunity.eligibility?.minCgpa != null && <span>CGPA {opportunity.eligibility.minCgpa}+</span>}
                    {opportunity.eligibility?.maxBacklogs != null && <span>Up to {opportunity.eligibility.maxBacklogs} backlogs</span>}
                    {opportunity.eligibility?.requiredSkills?.length > 0 && <span>{opportunity.eligibility.requiredSkills.join(', ')}</span>}
                  </div>
                  <EligibilityCheck opportunityId={opportunity._id} />
                  <div className="opportunity-actions">
                    {application ? <span className="tracked-label">In tracker · {application.status}</span> : <button className="secondary-button" type="button" disabled={busy} onClick={() => trackOpportunity(opportunity, 'saved')}>{busy ? 'Saving…' : 'Save for later'}</button>}
                    {saved && <button className="primary-button compact-button" type="button" disabled={busy} onClick={() => trackOpportunity(opportunity, 'applied')}>{busy ? 'Updating…' : 'Mark as applied'}</button>}
                    {!application && <button className="primary-button compact-button" type="button" disabled={busy} onClick={() => trackOpportunity(opportunity, 'applied')}>{busy ? 'Adding…' : 'Mark as applied'}</button>}
                    {application && <Link className="secondary-link" to="/applications">Manage</Link>}
                    {applyUrl && <a className="secondary-link" href={applyUrl} target="_blank" rel="noreferrer">Company site ↗</a>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
        {!loading && pagination.pages > 1 && <div className="pagination"><button className="secondary-button" type="button" disabled={pagination.page <= 1} onClick={() => setActiveFilters((value) => ({ ...value, page: value.page - 1 }))}>Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button className="secondary-button" type="button" disabled={pagination.page >= pagination.pages} onClick={() => setActiveFilters((value) => ({ ...value, page: value.page + 1 }))}>Next</button></div>}
      </section>
    </main>
  );
}
