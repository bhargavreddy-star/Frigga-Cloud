const mongoose = require('mongoose');

const JOB_TYPES = ['Full-time', 'Internship', 'Remote'];
const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Application must belong to a user'],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be Full-time, Internship, or Remote',
      },
      required: [true, 'Job type is required'],
      default: 'Full-time',
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message:
          'Status must be Applied, Assessment, Interview, Selected, or Rejected',
      },
      required: [true, 'Application status is required'],
      default: 'Applied',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [80, 'Salary/package cannot exceed 80 characters'],
      default: '',
    },
    jobPostingUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job posting URL cannot exceed 500 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common user-scoped queries, sorting, and filtering
applicationSchema.index({ user: 1, applicationDate: -1 });
applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, jobType: 1 });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
