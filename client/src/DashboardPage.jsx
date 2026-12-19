import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api.js';
import { safeExternalUrl } from './externalUrl.js';
import { useAuth } from './app/AuthContext.jsx';
import SiteHeader from './SiteHeader.jsx';

const statusLabels = {
  saved: 'Saved', applied: 'Applied', assessment: 'Assessment', interview: 'Interview',
  offer: 'Offer', rejected: 'Rejected', withdrawn: 'Withdrawn',
};

function formatDate(value) {
  if (!value) return 'No date';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/v1/dashboard')
      .then(({ data }) => setDashboard(data))
      .catch(() => setError('We could not load your dashboard. Please refresh and try again.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="profile-layout">
      <SiteHeader />
      <section className="content-shell dashboard-shell">
        <div className="section-heading dashboard-heading">
          <div><p className="eyebrow">Your placement journey</p><h1>Dashboard</h1><p className="intro">Welcome back{user?.name ? `, ${user.name}` : ''}. Here’s where things stand.</p></div>
          <div className="dashboard-shortcuts"><Link className="secondary-link" to="/opportunities">Browse opportunities</Link><Link className="secondary-link" to="/interview-prep">Plan interview prep</Link></div>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading ? <p className="page-message compact-message" role="status">Loading your dashboard…</p> : dashboard && (
          <>
            <div className="dashboard-stats">
              <article className="dashboard-stat"><span>Applications tracked</span><strong>{dashboard.applications.total}</strong><Link to="/applications">View tracker</Link></article>
              <article className="dashboard-stat"><span>Active applications</span><strong>{dashboard.applications.active}</strong><small>Saved through interview stages</small></article>
              <article className="dashboard-stat"><span>Interviews</span><strong>{dashboard.applications.interviews}</strong><small>Applications at interview stage</small></article>
              <article className="dashboard-stat"><span>Offers</span><strong>{dashboard.applications.offers}</strong><small>Offers recorded in your tracker</small></article>
            </div>

            <section className="dashboard-panel prep-progress-panel" aria-labelledby="prep-progress-title">
              <div className="panel-heading"><div><p className="eyebrow">Interview readiness</p><h2 id="prep-progress-title">Preparation progress</h2></div><Link className="secondary-link" to="/interview-prep">Open checklist</Link></div>
              <div className="progress-summary"><strong>{dashboard.interviewPrep.completionRate}%</strong><span>{dashboard.interviewPrep.completed} of {dashboard.interviewPrep.total} tasks complete</span></div>
              <progress max="100" value={dashboard.interviewPrep.completionRate} aria-label={`${dashboard.interviewPrep.completionRate}% of interview preparation tasks complete`} />
              {dashboard.interviewPrep.total === 0 && <p className="panel-empty-copy">Add a few small tasks to start tracking your interview preparation.</p>}
            </section>

            <section className="dashboard-panel" aria-labelledby="pipeline-title">
              <div className="panel-heading"><div><p className="eyebrow">Application overview</p><h2 id="pipeline-title">Your pipeline</h2></div><Link className="secondary-link" to="/applications">Manage applications</Link></div>
              {dashboard.applications.total === 0 ? <p className="panel-empty-copy">Your application stages will appear here after you add an opportunity to your tracker.</p> : (
                <div className="pipeline-list">
                  {dashboard.applications.statuses.map(({ status, count }) => (
                    <div className="pipeline-row" key={status}>
                      <span>{statusLabels[status] || status}</span>
                      <div className="pipeline-track"><span style={{ width: `${Math.max(count ? 4 : 0, (count / dashboard.applications.total) * 100)}%` }} /></div>
                      <strong>{count}</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="dashboard-columns">
              <section className="dashboard-panel" aria-labelledby="recent-applications-title">
                <div className="panel-heading"><div><p className="eyebrow">Recently updated</p><h2 id="recent-applications-title">Applications</h2></div><Link className="secondary-link" to="/applications">See all</Link></div>
                {dashboard.applications.recent.length === 0 ? <p className="panel-empty-copy">No applications yet. Browse current roles to get started.</p> : <ul className="dashboard-list">{dashboard.applications.recent.map((application) => <li key={application._id}><div><strong>{application.opportunityId?.company || 'Opportunity unavailable'}</strong><span>{application.opportunityId?.role || 'Role details unavailable'}</span></div><span className={`dashboard-status status-${application.status}`}>{statusLabels[application.status] || application.status}</span></li>)}</ul>}
              </section>

              <section className="dashboard-panel" aria-labelledby="prep-upcoming-title">
                <div className="panel-heading"><div><p className="eyebrow">Keep moving</p><h2 id="prep-upcoming-title">Prep tasks due</h2></div><Link className="secondary-link" to="/interview-prep">Checklist</Link></div>
                {dashboard.interviewPrep.upcoming.length === 0 ? <p className="panel-empty-copy">No dated open tasks. Add due dates to see what’s coming up.</p> : <ul className="dashboard-list">{dashboard.interviewPrep.upcoming.map((item) => <li key={item._id}><div><strong>{item.title}</strong><span>{item.applicationId?.opportunityId?.company || 'General preparation'}</span></div><time dateTime={item.dueDate}>{formatDate(item.dueDate)}</time></li>)}</ul>}
              </section>
            </div>

            <section className="dashboard-panel" aria-labelledby="deadlines-title">
              <div className="panel-heading"><div><p className="eyebrow">Keep an eye on these</p><h2 id="deadlines-title">Upcoming opportunities</h2></div><Link className="secondary-link" to="/opportunities">Browse all</Link></div>
              {dashboard.upcomingOpportunities.length === 0 ? <p className="panel-empty-copy">There are no open opportunity deadlines right now.</p> : <ul className="dashboard-list deadline-list">{dashboard.upcomingOpportunities.map((opportunity) => { const applyUrl = safeExternalUrl(opportunity.applyUrl); return <li key={opportunity._id}><div><strong>{opportunity.company}</strong><span>{opportunity.role} · {opportunity.location}</span></div><div className="deadline-actions"><time dateTime={opportunity.applicationDeadline}>Apply by {formatDate(opportunity.applicationDeadline)}</time>{applyUrl && <a className="secondary-link" href={applyUrl} target="_blank" rel="noreferrer">Company site ↗</a>}</div></li>; })}</ul>}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
