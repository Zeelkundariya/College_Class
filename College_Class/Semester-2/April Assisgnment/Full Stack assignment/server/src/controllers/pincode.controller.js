const Pincode = require('../models/pincode.model');
const { Parser } = require('json2csv');

exports.getStates = async (req, res) => {
  try {
    const states = await Pincode.distinct('stateName');
    res.json(states.sort());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDistricts = async (req, res) => {
  try {
    const districts = await Pincode.distinct('districtName', { stateName: req.params.state });
    res.json(districts.sort());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTaluks = async (req, res) => {
  try {
    const taluks = await Pincode.distinct('taluk', { 
      stateName: req.params.state,
      districtName: req.params.district
    });
    res.json(taluks.sort());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPincodes = async (req, res) => {
  try {
    const { state, district, taluk, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (state) query.stateName = state;
    if (district) query.districtName = district;
    if (taluk) query.taluk = taluk;
    if (search) query.$or = [{ officeName: { $regex: search, $options: 'i' } }, { pincode: Number(search) || 0 }];

    const total = await Pincode.countDocuments(query);
    const data = await Pincode.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ data, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPincodeDetails = async (req, res) => {
  try {
    const data = await Pincode.findOne({ pincode: Number(req.params.pincode) });
    if (!data) return res.status(404).json({ message: 'PIN Code not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const totalPincodes = await Pincode.countDocuments({});
    const totalStates = (await Pincode.distinct('stateName')).length;
    const deliveryOffices = await Pincode.countDocuments({ deliveryStatus: 'Delivery' });
    const nonDeliveryOffices = await Pincode.countDocuments({ deliveryStatus: 'Non-Delivery' });
    res.json({ totalPincodes, totalStates, deliveryOffices, nonDeliveryOffices });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getStateDistribution = async (req, res) => {
  try {
    const stats = await Pincode.aggregate([
      { $group: { _id: '$stateName', count: { $sum: 1 } } },
      { $project: { state: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } }
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDeliveryDistribution = async (req, res) => {
  try {
    const delivery = await Pincode.countDocuments({ deliveryStatus: 'Delivery' });
    const nonDelivery = await Pincode.countDocuments({ deliveryStatus: 'Non-Delivery' });
    res.json({ delivery, nonDelivery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.exportCSV = async (req, res) => {
  try {
    const { state, district, taluk } = req.query;
    const query = {};
    if (state) query.stateName = state;
    if (district) query.districtName = district;
    if (taluk) query.taluk = taluk;

    const data = await Pincode.find(query).lean();
    const fields = ['officeName', 'pincode', 'officeType', 'deliveryStatus', 'divisionName', 'regionName', 'circleName', 'taluk', 'districtName', 'stateName'];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(data);
    res.header('Content-Type', 'text/csv');
    res.attachment(`registry_export.csv`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
