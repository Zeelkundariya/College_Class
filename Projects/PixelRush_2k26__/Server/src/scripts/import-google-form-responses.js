/**
 * Google Form / Google Sheets Bulk Import Script for PixelRush
 *
 * Reads Google Forms / Google Sheets CSV or JSON exports and seeds/updates
 * Team documents in MongoDB with the corrected `university` field:
 * - "Swaminarayan University" / "SU" -> 'SU'
 * - "Swarnim University" / "Swarnim" -> 'Swarnim'
 *
 * Usage:
 *   node import-google-form-responses.js --file ./responses.csv [--dry-run]
 *   node import-google-form-responses.js --sample-test
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function hashPassword(password) {
  return crypto.createHash('sha256').update(password + '_pixelrush_salt_2026').digest('hex');
}

/**
 * Normalizes university field from Google Forms / Sheets to enum 'SU' | 'Swarnim'
 */
export function normalizeUniversity(rawVal) {
  if (!rawVal) return null;
  const str = String(rawVal).trim();
  const lower = str.toLowerCase();

  if (lower.includes('swaminarayan') || lower === 'su') {
    return 'SU';
  }
  if (lower.includes('swarnim')) {
    return 'Swarnim';
  }
  return null;
}

/**
 * Parses CSV lines into objects based on header row
 */
export function parseCsv(content) {
  const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  // Parse header
  const parseRow = (rowStr) => {
    const values = [];
    let insideQuotes = false;
    let current = '';

    for (let i = 0; i < rowStr.length; i++) {
      const char = rowStr[i];
      if (char === '"') {
        if (insideQuotes && rowStr[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (char === ',' && !insideQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  };

  const headers = parseRow(lines[0]);
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const rawValues = parseRow(lines[i]);
    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h] = rawValues[idx] || '';
    });
    rows.push(rowObj);
  }

  return rows;
}

/**
 * Maps spreadsheet row into standardized Team object
 */
export function mapRowToTeam(row, sequenceIndex = 1) {
  // Find University column
  const uniKey = Object.keys(row).find(k => 
    /university|institution|department|college/i.test(k)
  );
  const rawUni = uniKey ? row[uniKey] : '';
  const university = normalizeUniversity(rawUni);

  if (!university) {
    throw new Error(`Invalid or missing University in row: "${rawUni}". Must be "Swaminarayan University" or "Swarnim University".`);
  }

  // Find Team Name
  const teamNameKey = Object.keys(row).find(k => /team\s*name/i.test(k)) || 'Team Name';
  const teamName = (row[teamNameKey] || '').trim();
  if (!teamName) {
    throw new Error('Missing Team Name.');
  }

  // Find Leader details
  const leaderNameKey = Object.keys(row).find(k => /leader\s*name|leader.*full\s*name|full\s*name.*leader/i.test(k)) || Object.keys(row).find(k => /name/i.test(k));
  const leaderEmailKey = Object.keys(row).find(k => /leader\s*email|email\s*address|email/i.test(k)) || 'Email';
  const leaderGithubKey = Object.keys(row).find(k => /github/i.test(k)) || 'GitHub';

  const leaderName = (row[leaderNameKey] || '').trim();
  const leaderEmail = (row[leaderEmailKey] || '').trim().toLowerCase();
  const leaderGithub = (row[leaderGithubKey] || '').trim();

  if (!leaderName || !leaderEmail) {
    throw new Error(`Missing Leader name or email for team "${teamName}".`);
  }

  const teamId = `PR-2026-${String(sequenceIndex).padStart(3, '0')}`;
  const rawPasscode = `PR-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  return {
    teamId,
    teamName,
    university, // 'SU' | 'Swarnim'
    deskNumber: `Desk ${sequenceIndex}`,
    passwordHash: hashPassword(rawPasscode),
    rawPasscode,
    status: 'active',
    members: [
      {
        name: leaderName,
        email: leaderEmail,
        github: leaderGithub,
        role: 'LEADER'
      }
    ],
    scores: {
      round1: { total: 0, isLocked: false },
      round2: { total: 0, isLocked: false },
      round3: { total: 0, isLocked: false }
    }
  };
}

async function run() {
  const args = process.argv.slice(2);
  const isSampleTest = args.includes('--sample-test');
  const isDryRun = args.includes('--dry-run') || isSampleTest;

  console.log('🏛️  PixelRush Google Form / Sheets Response Importer');
  console.log('═════════════════════════════════════════════════════');

  let rows = [];

  if (isSampleTest) {
    console.log('📋 Running Sample Test with synthetic Google Form responses...');
    const sampleCsv = `Timestamp,Team Name,University,Team Leader Name,Leader Email,Leader GitHub
2026-09-14 10:00:00,BytePioneers,Swaminarayan University,Aarav Patel,aarav@codinggita.com,@aaravp
2026-09-14 10:05:00,InnovateX,Swarnim University,Bhavya Dave,bhavya@codinggita.com,@bhavyad
2026-09-14 10:10:00,LogicCrafters,SU,Chirag Shah,chirag@codinggita.com,@chirags
2026-09-14 10:15:00,PixelWizards,Swarnim,Diya Mehta,diya@codinggita.com,@diyam`;
    rows = parseCsv(sampleCsv);
  } else {
    const fileArgIdx = args.indexOf('--file');
    if (fileArgIdx === -1 || !args[fileArgIdx + 1]) {
      console.error('Error: Please specify input file: --file <path_to_csv>');
      process.exit(1);
    }
    const filePath = path.resolve(process.cwd(), args[fileArgIdx + 1]);
    if (!fs.existsSync(filePath)) {
      console.error(`Error: File not found at ${filePath}`);
      process.exit(1);
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    rows = parseCsv(content);
  }

  console.log(`Parsed ${rows.length} rows from input.\n`);

  const teamsToInsert = [];
  const errors = [];

  rows.forEach((r, idx) => {
    try {
      const mapped = mapRowToTeam(r, idx + 1);
      teamsToInsert.push(mapped);
    } catch (err) {
      errors.push({ row: idx + 1, error: err.message });
    }
  });

  console.log('Validation Results:');
  console.log(`✅ Valid Teams: ${teamsToInsert.length}`);
  console.log(`❌ Invalid Rows: ${errors.length}\n`);

  if (errors.length > 0) {
    console.log('Errors:');
    errors.forEach(e => console.log(`  Row ${e.row}: ${e.error}`));
    console.log('');
  }

  console.log('Mapped Teams Summary:');
  teamsToInsert.forEach(t => {
    console.log(`  [${t.teamId}] ${t.teamName.padEnd(20)} | University: ${t.university} (${t.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University'}) | Leader: ${t.members[0].name}`);
  });

  if (isDryRun) {
    console.log('\n[DRY RUN COMPLETE] No database changes made.');
    return;
  }

  // Live Database Insert
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pixelrush';
  console.log(`\nConnecting to MongoDB (${mongoUri})...`);
  await mongoose.connect(mongoUri);

  const { Team } = await import('../models/Team.js');

  for (const t of teamsToInsert) {
    const exists = await Team.findOne({ teamName: t.teamName });
    if (exists) {
      exists.university = t.university;
      await exists.save();
      console.log(`Updated university for existing team ${t.teamName} -> ${t.university}`);
    } else {
      await Team.create(t);
      console.log(`Created new team ${t.teamName} (${t.teamId}) -> ${t.university}`);
    }
  }

  console.log('\n🎉 Successfully finished import.');
  await mongoose.disconnect();
}

if (process.argv[1] && process.argv[1].endsWith('import-google-form-responses.js')) {
  run().catch(err => {
    console.error('Fatal error during import:', err);
    process.exit(1);
  });
}
