const mongoose = require('mongoose');
const Application = require('../models/Application');
const { APPLICATION_STATUSES, JOB_TYPES } = require('../models/Application');
const { asyncHandler, escapeRegex } = require('../utils/helpers');

const UPDATABLE_FIELDS = [
  'companyName',
  'jobRole',
  'jobDescription',
  'location',
  'jobType',
  'applicationDate',
  'status',
  'salary',
  'jobPostingUrl',
  'notes',
];

/**
 * Finds an application by ID and enforces ownership by the authenticated user.
 */
const findOwnedApplication = async (id, userId, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid application ID format.');
  }

  const application = await Application.findById(id);
  if (!application) {
    res.status(404);
    throw new Error('Job application not found.');
  }

  if (application.user.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('Access denied. You do not have permission to access this application.');
  }

  return application;
};

/**
 * @desc    Get all job applications for the logged-in user with search, filters, and sorting
 * @route   GET /api/applications
 * @access  Private
 */
const getApplications = asyncHandler(async (req, res) => {
  const { search, status, jobType, sort } = req.query;

  const query = { user: req.user._id };

  if (status && status !== 'All' && APPLICATION_STATUSES.includes(status)) {
    query.status = status;
  }

  if (jobType && jobType !== 'All' && JOB_TYPES.includes(jobType)) {
    query.jobType = jobType;
  }

  if (search && search.trim()) {
    const safeSearch = search.trim().slice(0, 100);
    const safeRegex = new RegExp(escapeRegex(safeSearch), 'i');
    query.$or = [{ companyName: safeRegex }, { jobRole: safeRegex }];
  }

  let sortOption = { applicationDate: -1, createdAt: -1 };
  if (sort === 'oldest') {
    sortOption = { applicationDate: 1, createdAt: 1 };
  } else if (sort === 'company') {
    sortOption = { companyName: 1, applicationDate: -1 };
  }

  const applications = await Application.find(query).sort(sortOption);

  res.status(200).json({
    count: applications.length,
    applications,
  });
});

/**
 * @desc    Get dashboard statistics and recent applications for the logged-in user
 * @route   GET /api/applications/stats
 * @access  Private
 */
const getApplicationStats = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const [statusAgg, jobTypeAgg, monthlyAgg, recentApplications] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$jobType', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: {
            year: { $year: '$applicationDate' },
            month: { $month: '$applicationDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 },
    ]),
    Application.find({ user: userId })
      .sort({ applicationDate: -1, createdAt: -1 })
      .limit(5),
  ]);

  const statusCounts = APPLICATION_STATUSES.reduce((acc, s) => {
    acc[s] = 0;
    return acc;
  }, {});

  let total = 0;
  for (const item of statusAgg) {
    if (Object.prototype.hasOwnProperty.call(statusCounts, item._id)) {
      statusCounts[item._id] = item.count;
    }
    total += item.count;
  }

  const jobTypeCounts = JOB_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {});

  for (const item of jobTypeAgg) {
    if (Object.prototype.hasOwnProperty.call(jobTypeCounts, item._id)) {
      jobTypeCounts[item._id] = item.count;
    }
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyTrend = [...monthlyAgg].reverse().map((entry) => ({
    label: `${monthNames[entry._id.month - 1]} ${entry._id.year}`,
    count: entry.count,
  }));

  res.status(200).json({
    total,
    statusCounts,
    jobTypeCounts,
    monthlyTrend,
    recentApplications,
  });
});

/**
 * @desc    Create a new job application
 * @route   POST /api/applications
 * @access  Private
 */
const createApplication = asyncHandler(async (req, res) => {
  const payload = { user: req.user._id };

  for (const field of UPDATABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      payload[field] = req.body[field];
    }
  }

  const application = await Application.create(payload);

  res.status(201).json({ application });
});

/**
 * @desc    Get a single job application by ID
 * @route   GET /api/applications/:id
 * @access  Private
 */
const getApplicationById = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id, res);
  res.status(200).json({ application });
});

/**
 * @desc    Update an existing job application
 * @route   PUT /api/applications/:id
 * @access  Private
 */
const updateApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id, res);

  for (const field of UPDATABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      application[field] = req.body[field];
    }
  }

  const updatedApplication = await application.save();

  res.status(200).json({ application: updatedApplication });
});

/**
 * @desc    Delete a job application
 * @route   DELETE /api/applications/:id
 * @access  Private
 */
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id, res);
  await application.deleteOne();

  res.status(200).json({
    message: 'Application deleted successfully.',
    id: req.params.id,
  });
});

module.exports = {
  getApplications,
  getApplicationStats,
  createApplication,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
