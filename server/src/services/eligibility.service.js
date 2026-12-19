import { Opportunity } from '../models/Opportunity.js';
import { StudentProfile } from '../models/StudentProfile.js';

function normalize(value) {
  return value.trim().toLowerCase();
}

function addCheck(checks, check) {
  checks.push(check);
}

export async function evaluateStudentEligibility(userId, opportunityId) {
  const [opportunity, profile] = await Promise.all([
    Opportunity.findOne({ _id: opportunityId, published: true, applicationDeadline: { $gte: new Date() } }).lean(),
    StudentProfile.findOne({ userId }).lean(),
  ]);

  if (!opportunity) {
    const error = new Error('Opportunity was not found or is no longer open.');
    error.status = 404;
    throw error;
  }
  if (!profile) {
    const error = new Error('Complete your student profile before checking eligibility.');
    error.status = 404;
    throw error;
  }

  const rules = opportunity.eligibility || {};
  const checks = [];

  if (rules.minCgpa != null) {
    const missing = profile.cgpa == null;
    const met = !missing && profile.cgpa >= rules.minCgpa;
    addCheck(checks, {
      key: 'cgpa', label: 'CGPA', result: missing ? 'incomplete' : met ? 'met' : 'not_met',
      requirement: `At least ${rules.minCgpa}`, profileValue: missing ? null : profile.cgpa,
      message: missing ? 'Add your CGPA to your profile.' : met ? `Your CGPA (${profile.cgpa}) meets the minimum.` : `Your CGPA (${profile.cgpa}) is below the minimum of ${rules.minCgpa}.`,
    });
  }

  if (rules.maxBacklogs != null) {
    const missing = profile.backlogCount == null;
    const met = !missing && profile.backlogCount <= rules.maxBacklogs;
    addCheck(checks, {
      key: 'backlogs', label: 'Active backlogs', result: missing ? 'incomplete' : met ? 'met' : 'not_met',
      requirement: `At most ${rules.maxBacklogs}`, profileValue: missing ? null : profile.backlogCount,
      message: missing ? 'Add your active backlog count to your profile.' : met ? `Your backlog count (${profile.backlogCount}) is within the limit.` : `Your backlog count (${profile.backlogCount}) is above the limit of ${rules.maxBacklogs}.`,
    });
  }

  if (rules.allowedBranches?.length) {
    const missing = !profile.branch?.trim();
    const met = !missing && rules.allowedBranches.some((branch) => normalize(branch) === normalize(profile.branch));
    addCheck(checks, {
      key: 'branch', label: 'Branch', result: missing ? 'incomplete' : met ? 'met' : 'not_met',
      requirement: rules.allowedBranches.join(', '), profileValue: missing ? null : profile.branch,
      message: missing ? 'Add your branch to your profile.' : met ? 'Your branch is accepted for this opportunity.' : `Your branch is not in the accepted list: ${rules.allowedBranches.join(', ')}.`,
    });
  }

  if (rules.graduationYears?.length) {
    const missing = profile.graduationYear == null;
    const met = !missing && rules.graduationYears.includes(profile.graduationYear);
    addCheck(checks, {
      key: 'graduationYear', label: 'Graduation year', result: missing ? 'incomplete' : met ? 'met' : 'not_met',
      requirement: rules.graduationYears.join(', '), profileValue: missing ? null : profile.graduationYear,
      message: missing ? 'Add your expected graduation year to your profile.' : met ? 'Your graduation year matches.' : `Accepted graduation years: ${rules.graduationYears.join(', ')}.`,
    });
  }

  if (rules.requiredSkills?.length) {
    const profileSkills = new Set((profile.skills || []).map(normalize));
    const missingProfileData = profileSkills.size === 0;
    const missingSkills = rules.requiredSkills.filter((skill) => !profileSkills.has(normalize(skill)));
    const result = missingProfileData ? 'incomplete' : missingSkills.length ? 'not_met' : 'met';
    addCheck(checks, {
      key: 'skills', label: 'Required skills', result,
      requirement: rules.requiredSkills.join(', '), profileValue: profile.skills || [],
      message: missingProfileData ? 'Add your skills to your profile.' : missingSkills.length ? `Add or build these required skills: ${missingSkills.join(', ')}.` : 'Your profile includes all listed skills.',
    });
  }

  const failed = checks.some((check) => check.result === 'not_met');
  const incomplete = checks.some((check) => check.result === 'incomplete');
  const status = checks.length === 0 ? 'no_requirements' : failed ? 'not_eligible' : incomplete ? 'incomplete' : 'eligible';
  const summary = status === 'no_requirements'
    ? 'No eligibility rules are listed for this opportunity.'
    : failed
      ? 'One or more listed requirements are not met. Review the results below.'
      : incomplete
        ? 'Add the missing profile details to finish this check.'
        : 'Your profile matches the listed requirements.';

  return {
    status,
    eligible: status === 'eligible' ? true : status === 'not_eligible' ? false : null,
    summary,
    opportunity: { id: opportunity.id, company: opportunity.company, role: opportunity.role },
    checks,
  };
}
