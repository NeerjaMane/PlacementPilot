import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api.js';

const statusLabels = {
  eligible: 'Matches listed requirements',
  not_eligible: 'Some requirements are not met',
  incomplete: 'Profile details needed',
  no_requirements: 'No listed requirements to compare',
};

const checkLabels = {
  met: 'Meets requirement',
  not_met: 'Does not meet requirement',
  incomplete: 'Needs profile information',
};

export default function EligibilityCheck({ opportunityId }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function checkEligibility() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/v1/opportunities/${opportunityId}/eligibility`);
      setResult(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not check eligibility. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="eligibility-check" aria-label="Eligibility checker">
      <button className="secondary-button" type="button" onClick={checkEligibility} disabled={loading}>
        {loading ? 'Checking…' : result ? 'Refresh eligibility check' : 'Check my eligibility'}
      </button>
      {error && <p className="form-error eligibility-error" role="alert">{error}</p>}
      {result && (
        <div className={`eligibility-result ${result.status}`} role="status">
          <h3>{statusLabels[result.status] || 'Eligibility results'}</h3>
          <p>{result.summary}</p>
          {result.checks.length > 0 && (
            <ul>
              {result.checks.map((check) => (
                <li className={`eligibility-${check.result}`} key={check.key}>
                  <span className="check-label">{check.label}</span>
                  <span className="check-outcome">{checkLabels[check.result]}</span>
                  <span className="check-message">{check.message}</span>
                </li>
              ))}
            </ul>
          )}
          {result.status === 'incomplete' && <Link to="/" className="secondary-link">Complete your profile</Link>}
          <small>Results compare your saved profile with the requirements listed for this role.</small>
        </div>
      )}
    </section>
  );
}
