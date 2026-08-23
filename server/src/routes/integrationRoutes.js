const express = require('express');
const integrationController = require('../controllers/integrationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/status', protect, integrationController.getStatus);
router.get('/', protect, integrationController.listIntegrations);
router.post('/', protect, integrationController.setupManualCredentials);

router.get('/oauth/:provider/start', protect, integrationController.startOAuth);
router.get('/oauth/:provider/callback', protect, integrationController.handleOAuthCallback);
router.post('/:provider/disconnect', protect, integrationController.disconnect);

module.exports = router;
