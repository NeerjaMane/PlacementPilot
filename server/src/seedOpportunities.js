import { connectDatabase } from './config/database.js';
import { Opportunity } from './models/Opportunity.js';
import mongoose from 'mongoose';

const sampleOpportunities = [
  {
    company: 'Northstar Labs', role: 'Graduate Software Engineer', employmentType: 'Full-time',
    location: 'Bengaluru, India', daysUntilDeadline: 45,
    description: 'Join a product engineering team building tools used by growing businesses. The graduate programme includes mentorship and rotations across the web platform.',
    eligibility: { minCgpa: 7, maxBacklogs: 0, allowedBranches: ['Computer Science', 'Information Technology'], graduationYears: [2027], requiredSkills: ['JavaScript'] },
  },
  {
    company: 'Maple Systems', role: 'Frontend Developer Intern', employmentType: 'Internship',
    location: 'Remote, India', daysUntilDeadline: 30,
    description: 'Work with designers and engineers to build accessible customer-facing web experiences using React and modern JavaScript.',
    eligibility: { minCgpa: 6.5, maxBacklogs: 1, allowedBranches: ['Computer Science', 'Information Technology', 'Electronics'], graduationYears: [2027, 2028], requiredSkills: ['React', 'JavaScript'] },
  },
  {
    company: 'Cedar Analytics', role: 'Data Engineering Associate', employmentType: 'Full-time',
    location: 'Hyderabad, India', daysUntilDeadline: 60,
    description: 'Help build reliable data pipelines and reporting systems. You will learn from senior engineers and work with product and analytics teams.',
    eligibility: { minCgpa: 7.5, maxBacklogs: 0, allowedBranches: ['Computer Science', 'Information Technology', 'Mathematics'], graduationYears: [2027], requiredSkills: ['SQL', 'Python'] },
  },
  {
    company: 'Harbor Digital', role: 'Quality Engineering Intern', employmentType: 'Internship',
    location: 'Pune, India', daysUntilDeadline: 38,
    description: 'Learn practical software testing, write clear bug reports, and help teams ship dependable web applications.',
    eligibility: { minCgpa: 6, maxBacklogs: 2, allowedBranches: [], graduationYears: [2027, 2028], requiredSkills: [] },
  },
  {
    company: 'Summit Cloud', role: 'Junior Platform Engineer', employmentType: 'Contract',
    location: 'Chennai, India', daysUntilDeadline: 52,
    description: 'Support cloud platform tooling and automation while pairing with an experienced infrastructure team.',
    eligibility: { minCgpa: 6.5, maxBacklogs: 0, allowedBranches: ['Computer Science', 'Information Technology', 'Electronics'], graduationYears: [2027], requiredSkills: ['Linux', 'Git'] },
  },
];

try {
  await connectDatabase();
  const now = new Date();
  const operations = sampleOpportunities.map(({ daysUntilDeadline, ...opportunity }) => ({
    updateOne: {
      filter: { company: opportunity.company, role: opportunity.role },
      update: { $setOnInsert: { ...opportunity, applicationDeadline: new Date(now.getTime() + daysUntilDeadline * 24 * 60 * 60 * 1000) } },
      upsert: true,
    },
  }));
  const result = await Opportunity.bulkWrite(operations);
  console.log(`Sample opportunities ready: ${result.upsertedCount} added, ${result.matchedCount} already present.`);
} catch (error) {
  console.error('Could not seed sample opportunities:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
