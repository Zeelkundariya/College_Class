const express = require('express');
const router = express.Router();
const { 
  getStates, 
  getDistricts, 
  getTaluks, 
  getPincodes, 
  getPincodeDetails, 
  getStats, 
  getStateDistribution, 
  getDeliveryDistribution, 
  exportCSV 
} = require('../controllers/pincode.controller');

router.get('/states', getStates);
router.get('/states/:state/districts', getDistricts);
router.get('/states/:state/districts/:district/taluks', getTaluks);
router.get('/pincodes', getPincodes);
router.get('/pincode/:pincode', getPincodeDetails);
router.get('/stats', getStats);
router.get('/stats/state-distribution', getStateDistribution);
router.get('/stats/delivery-distribution', getDeliveryDistribution);
router.get('/export', exportCSV);

module.exports = router;
