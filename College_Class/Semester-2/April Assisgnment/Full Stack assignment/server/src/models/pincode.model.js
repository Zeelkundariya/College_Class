const mongoose = require('mongoose');

const pincodeSchema = new mongoose.Schema({
  officeName: { type: String, required: true },
  pincode: { type: Number, required: true },
  officeType: String,
  deliveryStatus: String,
  divisionName: String,
  regionName: String,
  circleName: String,
  taluk: { type: String, required: true },
  districtName: { type: String, required: true },
  stateName: { type: String, required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number]
  }
});

pincodeSchema.index({ officeName: 'text', stateName: 1, districtName: 1, taluk: 1 });

module.exports = mongoose.model('Pincode', pincodeSchema);
