const express = require('express');
const { body } = require('express-validator');
const {
  getApplications,
  getApplicationStats,
  createApplication,
  getApplicationById,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const { APPLICATION_STATUSES, JOB_TYPES } = require('../models/Application');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

const sharedApplicationFields = [
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}.`),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`),
  body('applicationDate')
    .optional()
    .isISO8601()
    .withMessage('Application date must be a valid date.'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters.'),
  body('salary')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Salary/package cannot exceed 80 characters.'),
  body('jobPostingUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Job posting URL must start with http:// or https://.'),
  body('jobDescription')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Job description cannot exceed 5000 characters.'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Notes cannot exceed 3000 characters.'),
];

const createApplicationValidation = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required.')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters.'),
  body('jobRole')
    .trim()
    .notEmpty()
    .withMessage('Job role is required.')
    .isLength({ max: 120 })
    .withMessage('Job role cannot exceed 120 characters.'),
  ...sharedApplicationFields,
];

const updateApplicationValidation = [
  body('companyName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty.')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters.'),
  body('jobRole')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job role cannot be empty.')
    .isLength({ max: 120 })
    .withMessage('Job role cannot exceed 120 characters.'),
  ...sharedApplicationFields,
];

// All application routes require authentication
router.use(protect);

// /stats must be registered before /:id so "stats" is not treated as an ID
router.get('/stats', getApplicationStats);

router
  .route('/')
  .get(getApplications)
  .post(createApplicationValidation, validateRequest, createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .put(updateApplicationValidation, validateRequest, updateApplication)
  .delete(deleteApplication);

module.exports = router;
