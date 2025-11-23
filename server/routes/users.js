const express = require('express');
const { getCurrentUser, getAdmins } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/me', getCurrentUser);
router.get('/admins', getAdmins);




module.exports = router;