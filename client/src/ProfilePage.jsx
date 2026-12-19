import { useEffect, useState } from 'react';
import { api } from './api.js';
import SiteHeader from './SiteHeader.jsx';

const emptyProfile = { college: '', degree: '', branch: '', graduationYear: '', cgpa: '', backlogCount: '0', skills: '', phone: '' };

function toFormValues(profile) {
  return {
    college: profile.college || '', degree: profile.degree || '', branch: profile.branch || '',
    graduationYear: profile.graduationYear ?? '', cgpa: profile.cgpa ?? '', backlogCount: profile.backlogCount ?? 0,
    skills: (profile.skills || []).join(', '), phone: profile.phone || '',
  };
}

export default function ProfilePage() {
  const [form, setForm] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/v1/profile')
      .then(({ data }) => setForm(toFormValues(data.profile)))
      .catch(() => setError('We could not load your profile. Refresh the page to try again.'))
      .finally(() => setLoading(false));
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage('');
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    const profile = {
      college: form.college, degree: form.degree, branch: form.branch,
      graduationYear: form.graduationYear === '' ? null : Number(form.graduationYear),
      cgpa: form.cgpa === '' ? null : Number(form.cgpa), backlogCount: Number(form.backlogCount),
      skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean), phone: form.phone,
    };

    try {
      const { data } = await api.put('/v1/profile', profile);
      setForm(toFormValues(data.profile));
      setMessage('Your profile has been saved.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not save your profile. Check your entries and try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="page-message" role="status">Loading your profile…</main>;

  return (
    <main className="profile-layout">
      <SiteHeader />
      <section className="profile-card" aria-labelledby="profile-title">
        <p className="eyebrow">Your student profile</p>
        <h1 id="profile-title">Let’s get to know you</h1>
        <p className="intro">Add your academic details now. You can update them any time.</p>
        <form onSubmit={saveProfile}>
          <div className="form-grid">
            <label className="field"><span>College</span><input name="college" value={form.college} onChange={updateField} maxLength="120" /></label>
            <label className="field"><span>Degree</span><input name="degree" value={form.degree} onChange={updateField} placeholder="e.g. B.Tech" maxLength="80" /></label>
            <label className="field"><span>Branch</span><input name="branch" value={form.branch} onChange={updateField} placeholder="e.g. Computer Science" maxLength="80" /></label>
            <label className="field"><span>Graduation year</span><input name="graduationYear" type="number" value={form.graduationYear} onChange={updateField} min="2000" max="2100" /></label>
            <label className="field"><span>CGPA (out of 10)</span><input name="cgpa" type="number" value={form.cgpa} onChange={updateField} min="0" max="10" step="0.01" /></label>
            <label className="field"><span>Active backlogs</span><input name="backlogCount" type="number" value={form.backlogCount} onChange={updateField} min="0" max="100" step="1" /></label>
            <label className="field"><span>Skills</span><input name="skills" value={form.skills} onChange={updateField} placeholder="JavaScript, React, SQL" maxLength="2500" /><small>Separate skills with commas.</small></label>
            <label className="field"><span>Phone (optional)</span><input name="phone" type="tel" value={form.phone} onChange={updateField} autoComplete="tel" maxLength="30" /></label>
          </div>
          {message && <p className="form-success" role="status">{message}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button save-button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
        </form>
      </section>
    </main>
  );
}
