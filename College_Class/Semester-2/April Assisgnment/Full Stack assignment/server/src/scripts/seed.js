const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const Pincode = require('../models/pincode.model');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Absolute path to ensure 100% reliability in seeder execution
const csvFilePath = 'C:\\Users\\zeelk\\OneDrive\\Desktop\\Full Stack assignment\\server\\all_india_pin_code.csv';

const stateAliases = {
  'ANDAMAN & NICOBA': 'ANDAMAN & NICOBAR ISLANDS',
  'ANDAMAN & NORTH NICOBAR': 'ANDAMAN & NICOBAR ISLANDS',
};

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Registry Hub Connection: SECURED for Seeding');

    await Pincode.deleteMany({});
    console.log('🗑️ Legacy Registry Records: PRUNED');

    const results = [];
    fs.createReadStream(csvFilePath)
      .pipe(csv({
        mapHeaders: ({ header }) => header.trim()
      }))
      .on('data', (data) => {
        const normalize = (val) => val ? val.trim().toUpperCase() : '';

        let stateName = normalize(data.stateName);
        if (stateAliases[stateName]) {
          stateName = stateAliases[stateName];
        }

        const districtName = normalize(data.districtName);
        const taluk = normalize(data.taluk);

        if (data.officeName && data.pincode && stateName) {
          results.push({
            officeName: data.officeName.trim(),
            pincode: Number(data.pincode),
            officeType: data.officeType ? data.officeType.trim() : '',
            deliveryStatus: data.deliveryStatus ? data.deliveryStatus.trim() : '',
            divisionName: normalize(data.divisionName),
            regionName: normalize(data.regionName),
            circleName: normalize(data.circleName),
            taluk: taluk,
            districtName: districtName,
            stateName: stateName,
          });
        }
      })
      .on('end', async () => {
        try {
          if (results.length === 0) {
            console.error('❌ FATAL: No valid records detected.');
            process.exit(1);
          }
          
          console.log(`📦 Injecting ${results.length} National Registry Nodes...`);
          
          const batchSize = 10000;
          for (let i = 0; i < results.length; i += batchSize) {
            const batch = results.slice(i, i + batchSize);
            await Pincode.insertMany(batch);
            process.stdout.write(`⚡ Processing Hub Nodes: ${Math.round((i / results.length) * 100)}%\r`);
          }

          console.log('\n✅ National Registry Hub: 100% SANITIZED & ONLINE');
          process.exit();
        } catch (err) {
          console.error('\n❌ Hub Injection Failure:', err.message);
          process.exit(1);
        }
      });
  } catch (err) {
    console.error('❌ Seeder Connection Failure:', err.message);
    process.exit(1);
  }
};

seedDB();
