const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Application = require('../models/Application');

dotenv.config();

const SAMPLE_DATA = [
  {
    companyName: 'Frigga Cloud Labs',
    jobRole: 'Full Stack MERN Developer',
    jobType: 'Full-time',
    status: 'Assessment',
    applicationDate: '2026-12-20',
    location: 'Bengaluru, India',
    salary: '12 LPA',
    jobPostingUrl: 'https://careers.friggacloud.example/mern-developer',
    jobDescription:
      'Build scalable full-stack web applications using MongoDB, Express.js, React, and Node.js with clean REST APIs and responsive UI.',
    notes: 'Technical hiring assessment submitted. Awaiting review.',
  },
  {
    companyName: 'Razorpay',
    jobRole: 'Frontend Engineer (React)',
    jobType: 'Full-time',
    status: 'Interview',
    applicationDate: '2026-12-18',
    location: 'Bengaluru, India',
    salary: '18 LPA',
    jobPostingUrl: 'https://razorpay.com/jobs/frontend-engineer',
    jobDescription:
      'Develop high-throughput merchant dashboards, reusable design system components, and accessible payment flows in React.',
    notes: 'Round 1 JS/React machine coding cleared. System design round scheduled.',
  },
  {
    companyName: 'Vercel',
    jobRole: 'Product Engineer',
    jobType: 'Remote',
    status: 'Applied',
    applicationDate: '2026-12-14',
    location: 'Remote',
    salary: '$115,000/yr',
    jobPostingUrl: 'https://vercel.com/careers',
    jobDescription:
      'Collaborate across design and infrastructure teams to ship developer-facing workflows, real-time logs, and deployment previews.',
    notes: 'Applied with portfolio link and GitHub projects.',
  },
  {
    companyName: 'Postman',
    jobRole: 'Backend Node.js Developer',
    jobType: 'Full-time',
    status: 'Interview',
    applicationDate: '2026-12-08',
    location: 'Bengaluru, India',
    salary: '16 LPA',
    jobPostingUrl: 'https://www.postman.com/company/careers/',
    jobDescription:
      'Design resilient REST microservices, authentication middleware, and MongoDB/PostgreSQL data pipelines.',
    notes: 'Hiring manager discussion completed; technical deep-dive next.',
  },
  {
    companyName: 'Supabase',
    jobRole: 'Full Stack Engineering Intern',
    jobType: 'Internship',
    status: 'Selected',
    applicationDate: '2026-11-26',
    location: 'Remote',
    salary: '$2,500/mo',
    jobPostingUrl: 'https://supabase.com/careers',
    jobDescription:
      'Work on developer tooling, dashboard workflows, and API integration tests.',
    notes: 'Received internship offer! Reviewing start dates.',
  },
  {
    companyName: 'Atlassian',
    jobRole: 'Software Engineer I',
    jobType: 'Full-time',
    status: 'Applied',
    applicationDate: '2026-11-19',
    location: 'Hyderabad, India',
    salary: '20 LPA',
    jobPostingUrl: 'https://www.atlassian.com/company/careers',
    jobDescription:
      'Build collaborative cloud features with a strong focus on reliability, automated testing, and performance.',
    notes: 'Referred by university alumni.',
  },
  {
    companyName: 'Linear',
    jobRole: 'UI Systems Engineer',
    jobType: 'Remote',
    status: 'Rejected',
    applicationDate: '2026-11-05',
    location: 'Remote',
    salary: '$130,000/yr',
    jobPostingUrl: 'https://linear.app/careers',
    jobDescription:
      'Craft keyboard-first interfaces, local-first sync engines, and low-latency state management.',
    notes: 'Good feedback on UI polish; position filled internally.',
  },
  {
    companyName: 'Zoho Corporation',
    jobRole: 'Member Technical Staff',
    jobType: 'Full-time',
    status: 'Selected',
    applicationDate: '2026-10-22',
    location: 'Chennai, India',
    salary: '10 LPA',
    jobPostingUrl: 'https://www.zoho.com/careers/',
    jobDescription:
      'Full-stack product engineering across cloud SaaS modules, REST APIs, and database optimization.',
    notes: 'Cleared all 4 rounds and received final offer letter.',
  },
];

const runSeed = async () => {
  await connectDB();

  const targetEmail = process.argv[2]?.trim().toLowerCase();
  let user;

  if (targetEmail) {
    user = await User.findOne({ email: targetEmail });
    if (!user) {
      console.error(`No user found with email: ${targetEmail}`);
      await mongoose.disconnect();
      process.exit(1);
    }
  } else {
    user = await User.findOne().sort({ createdAt: 1 });
    if (!user) {
      console.error(
        'No registered users found. Please register an account in the app first, then run: npm run seed -- your@email.com'
      );
      await mongoose.disconnect();
      process.exit(1);
    }
  }

  const docs = SAMPLE_DATA.map((item) => ({
    ...item,
    user: user._id,
  }));

  await Application.insertMany(docs);
  console.log(`Inserted ${docs.length} sample applications for ${user.email}`);
  await mongoose.disconnect();
};

runSeed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
