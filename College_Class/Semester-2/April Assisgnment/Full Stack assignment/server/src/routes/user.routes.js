const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/user.controller');

router.get('/check', (req, res) => {
  res.json({ status: 'Online', security: 'Secured', message: 'Registry Heartbeat: OK' });
});

router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;
