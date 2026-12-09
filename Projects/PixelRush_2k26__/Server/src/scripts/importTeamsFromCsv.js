#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PIXELRUSH 2026 — PRODUCTION CSV BULK-IMPORT PIPELINE FOR ONBOARDING TEAMS
 * ═══════════════════════════════════════════════════════════════════════════════
 * Standalone administrative CLI script to parse, validate, and onboard teams
 * from Google Forms / Google Sheets CSV exports into MongoDB.
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * USAGE INSTRUCTIONS:
 * ═══════════════════════════════════════════════════════════════════════════════
 * 1. Preview import without writing to DB (always run this first - safe default):
 *      node src/scripts/importTeamsFromCsv.js ./responses.csv
 *
 * 2. Actually commit the import to MongoDB:
 *      node src/scripts/importTeamsFromCsv.js ./responses.csv --commit
 *
 * 3. Update existing records instead of skipping them (optional):
 *      node src/scripts/importTeamsFromCsv.js ./responses.csv --commit --update
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * CREDENTIALS & SECURITY:
 * ═══════════════════════════════════════════════════════════════════════════════
 * After a successful --commit run, credentials are saved to:
 *   import-credentials-<timestamp>.csv
 *
 * Format: Team Name, Team ID, Email, Password
 * - Passwords are cryptographically generated (node:crypto randomBytes) and hashed
 *   with SHA-256 + secret salt prior to saving in MongoDB.
 * - Plaintext passwords are NEVER printed to console output or stored in MongoDB.
 * - Distribute credentials to teams and securely delete/archive this file afterwards.
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 * ⚠️  GENDER FIELD DECISION — FLAG, DON'T SILENTLY SKIP:
 * ═══════════════════════════════════════════════════════════════════════════════
 * Since Google Form response exports have no gender field, this import script
 * CANNOT automatically verify the mandatory rule (3 boys + 1 girl per team).
 * A warning is explicitly logged for every validated team.
 *
 * Two administrative options going forward:
 * (a) Add a gender question to the Google Form now, re-collect/re-export, and
 *     re-run import with automated gender validation, OR
 * (b) Accept that this rule is enforced manually/socially (teams self-attest
 *     when forming) rather than by the system, and administrators can verify
 *     rosters by eye during on-site badge distribution.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { parse } from 'csv-parse/sync';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from Server/.env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const VALID_UNIVERSITIES = {
  'Swaminarayan University': 'SU',
  'Swarnim University': 'Swarnim'
};

/**
 * Normalizes header string by trimming and collapsing internal whitespaces.
 * Handles messy Google Forms column names like "  Q1. Team Name  " or "Q8.  Gmail ID".
 */
export function normalizeHeader(str) {
  if (!str) return '';
  return String(str)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/**
 * Trims a cell value and converts undefined/null to empty string.
 */
export function trimValue(val) {
  return val == null ? '' : String(val).trim();
}

/**
 * Formats a GitHub username consistently (removes URLs, prefixes '@').
 */
export function formatGithub(val) {
  let g = trimValue(val);
  if (!g) return '';
  g = g.replace(/^https?:\/\/(?:www\.)?github\.com\//i, '').replace(/\/+$/, '');
  if (g && !g.startsWith('@')) {
    g = '@' + g;
  }
  return g;
}

/**
 * Hashes password using SHA-256 + salt matching the PixelRush auth system.
 */
export function hashPassword(password) {
  return crypto.createHash('sha256').update(password + '_pixelrush_salt_2026').digest('hex');
}

/**
 * Generates a cryptographically secure, readable passcode (e.g. PR-8F2D-9C3E).
 */
export function generateSecurePassword() {
  const p1 = crypto.randomBytes(2).toString('hex').toUpperCase();
  const p2 = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `PR-${p1}-${p2}`;
}

/**
 * Matches a list of candidate regex patterns against normalized header names.
 */
export function findHeaderKey(normalizedHeaders, patterns) {
  for (const pattern of patterns) {
    for (const [rawKey, normKey] of Object.entries(normalizedHeaders)) {
      if (pattern.test(normKey)) {
        return rawKey;
      }
    }
  }
  return null;
}

/**
 * Maps raw CSV row to standard schema object and extracts raw values.
 */
export function mapRowToTeamData(row, normalizedHeaders) {
  // 1. Timestamp / Submitted At
  const timeKey = findHeaderKey(normalizedHeaders, [
    /^timestamp$/i,
    /timestamp/i,
    /submitted\s*at/i,
    /^date$/i,
    /^time$/i
  ]);
  const rawTimestamp = timeKey ? trimValue(row[timeKey]) : '';
  const formSubmittedAt = rawTimestamp ? new Date(rawTimestamp) : new Date();

  // 2. Team Name
  const teamNameKey = findHeaderKey(normalizedHeaders, [
    /team\s*name/i,
    /^name\s*of\s*(?:the\s*)?team/i
  ]);
  const teamName = teamNameKey ? trimValue(row[teamNameKey]) : '';

  // 3. University
  const uniKey = findHeaderKey(normalizedHeaders, [
    /university/i,
    /institution/i,
    /^college/i
  ]);
  const rawUniversity = uniKey ? trimValue(row[uniKey]) : '';

  // 4. Team Leader
  const leaderNameKey = findHeaderKey(normalizedHeaders, [
    /leader.*(?:full\s*name|name)/i,
    /team\s*leader.*(?:full\s*name|name)/i,
    /^full\s*name\s*\(?leader\)?/i,
    /^leader\s*name/i
  ]);
  const leaderEmailKey = findHeaderKey(normalizedHeaders, [
    /leader.*(?:email|gmail)/i,
    /team\s*leader.*(?:email|gmail)/i,
    /^email\s*\(?leader\)?/i,
    /^gmail\s*\(?leader\)?/i
  ]);
  const leaderGithubKey = findHeaderKey(normalizedHeaders, [
    /leader.*github/i,
    /team\s*leader.*github/i,
    /^github.*\(?leader\)?/i
  ]);
  const leaderPhoneKey = findHeaderKey(normalizedHeaders, [
    /leader.*(?:phone|mobile|contact|whatsapp)/i,
    /team\s*leader.*(?:phone|mobile|contact|whatsapp)/i,
    /(?:phone|mobile|contact|whatsapp).*(?:leader)/i,
    /(?:phone|mobile|whatsapp)\s*(?:number)?$/i
  ]);

  const leader = {
    fullName: leaderNameKey ? trimValue(row[leaderNameKey]) : '',
    email: leaderEmailKey ? trimValue(row[leaderEmailKey]).toLowerCase() : '',
    githubUsername: leaderGithubKey ? formatGithub(row[leaderGithubKey]) : '',
    phoneNumber: leaderPhoneKey ? trimValue(row[leaderPhoneKey]) : ''
  };

  // 5. Members 2, 3, 4
  const members = [];
  const memberIndices = [2, 3, 4];

  // Try finding columns for member 2, 3, 4
  let hasNumberedColumns = memberIndices.every(idx => {
    return !!findHeaderKey(normalizedHeaders, [
      new RegExp(`(?:member|student|participant)\\s*${idx}.*(?:full\\s*name|name)`, 'i'),
      new RegExp(`(?:full\\s*name|name).*(?:member|student|participant)\\s*${idx}`, 'i')
    ]);
  });

  // Alternative: form might label the 3 members as 1, 2, 3 when leader is separate
  const searchIndices = hasNumberedColumns ? [2, 3, 4] : [1, 2, 3];

  for (const idx of searchIndices) {
    const mNameKey = findHeaderKey(normalizedHeaders, [
      new RegExp(`(?:member|student|participant)\\s*${idx}.*(?:full\\s*name|name)`, 'i'),
      new RegExp(`(?:full\\s*name|name).*(?:member|student|participant)\\s*${idx}`, 'i')
    ]);
    const mEmailKey = findHeaderKey(normalizedHeaders, [
      new RegExp(`(?:member|student|participant)\\s*${idx}.*(?:email|gmail)`, 'i'),
      new RegExp(`(?:email|gmail).*(?:member|student|participant)\\s*${idx}`, 'i')
    ]);
    const mGithubKey = findHeaderKey(normalizedHeaders, [
      new RegExp(`(?:member|student|participant)\\s*${idx}.*github`, 'i'),
      new RegExp(`github.*(?:member|student|participant)\\s*${idx}`, 'i')
    ]);

    members.push({
      memberSlot: idx,
      fullName: mNameKey ? trimValue(row[mNameKey]) : '',
      email: mEmailKey ? trimValue(row[mEmailKey]).toLowerCase() : '',
      githubUsername: mGithubKey ? formatGithub(row[mGithubKey]) : ''
    });
  }

  return {
    rawTimestamp,
    formSubmittedAt,
    teamName,
    rawUniversity,
    leader,
    members
  };
}

/**
 * Validates a parsed dataset for required fields, university enum, email formats, and duplicates.
 */
export function validateDataset(parsedRows) {
  const validTeams = [];
  const invalidRows = [];
  const teamNameCounts = new Map();
  const emailTeamMap = new Map();

  // First pass: collect duplicate occurrences across entire file
  parsedRows.forEach((row, index) => {
    const rowNum = index + 2; // 1-indexed including CSV header
    const cleanTeamName = row.teamName.toLowerCase();

    if (cleanTeamName) {
      if (!teamNameCounts.has(cleanTeamName)) {
        teamNameCounts.set(cleanTeamName, []);
      }
      teamNameCounts.get(cleanTeamName).push(rowNum);
    }

    const allEmails = [row.leader.email, ...row.members.map(m => m.email)].filter(Boolean);
    allEmails.forEach(email => {
      if (!emailTeamMap.has(email)) {
        emailTeamMap.set(email, []);
      }
      emailTeamMap.get(email).push({ rowNum, teamName: row.teamName || `Row ${rowNum}` });
    });
  });

  // Second pass: validate each row individually
  parsedRows.forEach((row, index) => {
    const rowNum = index + 2;
    const errors = [];

    // 1. Team Name required
    if (!row.teamName) {
      errors.push('Missing "Team Name"');
    } else {
      const dupeRows = teamNameCounts.get(row.teamName.toLowerCase()) || [];
      if (dupeRows.length > 1) {
        errors.push(`Duplicate Team Name "${row.teamName}" appears ${dupeRows.length} times in CSV (rows: ${dupeRows.join(', ')})`);
      }
    }

    // 2. University exact match validation
    let universityEnum = null;
    if (!row.rawUniversity) {
      errors.push('Missing "University / Institution"');
    } else if (VALID_UNIVERSITIES[row.rawUniversity]) {
      universityEnum = VALID_UNIVERSITIES[row.rawUniversity];
    } else {
      errors.push(
        `Invalid University: "${row.rawUniversity}". Must be exactly "Swaminarayan University" or "Swarnim University" (typos/variants not accepted).`
      );
    }

    // 3. Leader validation
    if (!row.leader.fullName) errors.push('Missing Leader Full Name');
    if (!row.leader.email) {
      errors.push('Missing Leader Email');
    } else if (!EMAIL_REGEX.test(row.leader.email)) {
      errors.push(`Invalid Leader Email format: "${row.leader.email}"`);
    }
    if (!row.leader.githubUsername) errors.push('Missing Leader GitHub Username');
    if (!row.leader.phoneNumber) errors.push('Missing Leader Phone Number');

    // 4. Members (3 members) validation
    if (row.members.length < 3) {
      errors.push(`Expected 3 additional team members, found ${row.members.length}`);
    } else {
      row.members.forEach((m, mIdx) => {
        const memberNum = mIdx + 2;
        if (!m.fullName) errors.push(`Missing Member ${memberNum} Full Name`);
        if (!m.email) {
          errors.push(`Missing Member ${memberNum} Email`);
        } else if (!EMAIL_REGEX.test(m.email)) {
          errors.push(`Invalid Member ${memberNum} Email format: "${m.email}"`);
        }
        if (!m.githubUsername) errors.push(`Missing Member ${memberNum} GitHub Username`);
      });
    }

    // 5. Cross-team duplicate emails check
    const rowEmails = [row.leader.email, ...row.members.map(m => m.email)].filter(Boolean);
    rowEmails.forEach(email => {
      const occurrences = emailTeamMap.get(email) || [];
      const distinctTeams = occurrences.filter(occ => occ.rowNum !== rowNum);
      if (distinctTeams.length > 0) {
        const otherRefs = distinctTeams.map(t => `"${t.teamName}" at row ${t.rowNum}`).join(', ');
        errors.push(`Email "${email}" also appears in other team(s): ${otherRefs}`);
      }
    });

    if (errors.length > 0) {
      invalidRows.push({
        rowNum,
        teamName: row.teamName || `[Unnamed Team Row ${rowNum}]`,
        errors
      });
    } else {
      validTeams.push({
        rowNum,
        teamName: row.teamName,
        university: universityEnum,
        rawUniversity: row.rawUniversity,
        formSubmittedAt: row.formSubmittedAt,
        leader: {
          fullName: row.leader.fullName,
          name: row.leader.fullName,
          email: row.leader.email,
          githubUsername: row.leader.githubUsername,
          github: row.leader.githubUsername,
          phoneNumber: row.leader.phoneNumber
        },
        members: row.members.map(m => ({
          fullName: m.fullName,
          name: m.fullName,
          email: m.email,
          githubUsername: m.githubUsername,
          github: m.githubUsername,
          role: 'MEMBER'
        })),
        // Roster including all 4 members for full backwards compatibility
        fullRoster: [
          {
            name: row.leader.fullName,
            fullName: row.leader.fullName,
            email: row.leader.email,
            github: row.leader.githubUsername,
            githubUsername: row.leader.githubUsername,
            role: 'LEADER'
          },
          ...row.members.map(m => ({
            name: m.fullName,
            fullName: m.fullName,
            email: m.email,
            github: m.githubUsername,
            githubUsername: m.githubUsername,
            role: 'MEMBER'
          }))
        ]
      });
    }
  });

  return { validTeams, invalidRows };
}

/**
 * Reads and parses CSV file from disk into validated team objects.
 */
export function parseCsvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at path: ${filePath}`);
  }

  const fileContent = fs.readFileSync(filePath, 'utf-8');
  return parseCsvContent(fileContent);
}

/**
 * Parses CSV text content into validated team objects.
 */
export function parseCsvContent(fileContent) {
  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true
  });

  if (!records || records.length === 0) {
    return { records: [], parsedRows: [], normalizedHeaders: {} };
  }

  // Build normalized headers lookup map
  const rawHeaders = Object.keys(records[0]);
  const normalizedHeaders = {};
  rawHeaders.forEach(h => {
    normalizedHeaders[h] = normalizeHeader(h);
  });

  const parsedRows = records.map(record => mapRowToTeamData(record, normalizedHeaders));
  return { records, parsedRows, normalizedHeaders };
}

/**
 * Finds highest sequential Team ID in the database and returns next starting sequence number.
 */
async function getNextSequenceNumber(TeamModel) {
  const existingTeams = await TeamModel.find({}, 'teamId').lean();
  let maxSeq = 0;

  for (const t of existingTeams) {
    if (t.teamId) {
      const match = t.teamId.match(/(?:PXR|PR)-2026-(\d+)/i);
      if (match && match[1]) {
        const num = parseInt(match[1], 10);
        if (num > maxSeq) {
          maxSeq = num;
        }
      }
    }
  }

  return maxSeq + 1;
}

/**
 * Main execution function.
 */
async function main() {
  const args = process.argv.slice(2);
  const isCommit = args.includes('--commit');
  const isUpdate = args.includes('--update');
  const csvFileArg = args.find(a => !a.startsWith('--'));

  console.log('\n═══════════════════════════════════════════════════════════════════════════════');
  console.log('🏛️   PIXELRUSH 2026 — PRODUCTION CSV TEAM ONBOARDING PIPELINE');
  console.log('═══════════════════════════════════════════════════════════════════════════════');
  console.log(`Mode: ${isCommit ? '🚀 COMMIT (Writing to MongoDB)' : '🔍 PREVIEW / DRY-RUN (Safe Default — DB Read-Only)'}`);
  if (isUpdate) console.log('Option: --update enabled (will update existing team documents instead of skipping)');

  if (!csvFileArg) {
    console.error('\n❌ ERROR: Please specify the path to your CSV file.');
    console.log('\nUsage Examples:');
    console.log('  Preview:  node src/scripts/importTeamsFromCsv.js ./responses.csv');
    console.log('  Commit:   node src/scripts/importTeamsFromCsv.js ./responses.csv --commit\n');
    process.exit(1);
  }

  const resolvedPath = path.resolve(process.cwd(), csvFileArg);
  console.log(`Source File: ${resolvedPath}\n`);

  let parsedData;
  try {
    parsedData = parseCsvFile(resolvedPath);
  } catch (err) {
    console.error(`❌ Failed to read or parse CSV: ${err.message}`);
    process.exit(1);
  }

  const { records, parsedRows } = parsedData;
  console.log(`📊 Total rows parsed from CSV: ${records.length}`);

  // Run comprehensive validations
  const { validTeams, invalidRows } = validateDataset(parsedRows);

  console.log(`\n📋 Validation Results:`);
  console.log(`   ✅ Valid Teams:   ${validTeams.length}`);
  console.log(`   ❌ Invalid Rows:  ${invalidRows.length}`);

  if (invalidRows.length > 0) {
    console.log('\n───────────────────────────────────────────────────────────────────────────────');
    console.log('❌ VALIDATION FAILURES (Rows will be skipped):');
    console.log('───────────────────────────────────────────────────────────────────────────────');
    invalidRows.forEach(item => {
      console.log(`  • Row ${item.rowNum} [${item.teamName}]:`);
      item.errors.forEach(err => console.log(`      - ${err}`));
    });
  }

  // Connect to MongoDB to verify existing teams and perform operations
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pixelrush';
  console.log(`\n🔌 Connecting to MongoDB: ${mongoUri.replace(/\/\/.*@/, '//***@')}`);

  let Team;
  try {
    await mongoose.connect(mongoUri);
    const teamModule = await import('../models/Team.js');
    Team = teamModule.Team;
  } catch (dbErr) {
    console.error(`\n❌ Failed to connect to MongoDB: ${dbErr.message}`);
    process.exit(1);
  }

  const teamsToImport = [];
  const teamsToUpdate = [];
  const teamsSkippedExisting = [];
  const genderWarnings = [];

  // Idempotency check against MongoDB
  for (const teamData of validTeams) {
    const existing = await Team.findOne({
      teamName: { $regex: new RegExp(`^${teamData.teamName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      university: teamData.university
    });

    if (existing) {
      if (isUpdate && isCommit) {
        teamsToUpdate.push({ teamData, existingId: existing.teamId, doc: existing });
      } else {
        teamsSkippedExisting.push({
          teamName: teamData.teamName,
          university: teamData.university,
          existingTeamId: existing.teamId,
          rowNum: teamData.rowNum
        });
      }
    } else {
      teamsToImport.push(teamData);
    }

    // Gender warning for every valid team
    genderWarnings.push({
      teamName: teamData.teamName,
      rowNum: teamData.rowNum,
      warning: 'Gender composition not verifiable from form data — manual verification required (3 boys + 1 girl mandatory rule)'
    });
  }

  // Get next sequential ID for new teams
  let currentSeq = await getNextSequenceNumber(Team);

  console.log('\n───────────────────────────────────────────────────────────────────────────────');
  console.log(isCommit ? '🚀 EXECUTION PLAN / COMMIT RESULTS:' : '🔍 DRY-RUN PREVIEW OF CHANGES:');
  console.log('───────────────────────────────────────────────────────────────────────────────');

  // Preview / Staging
  const newlyCreatedCredentials = [];

  for (const teamData of teamsToImport) {
    const assignedTeamId = `PXR-2026-${String(currentSeq).padStart(3, '0')}`;
    const rawPasscode = generateSecurePassword();
    const passHash = hashPassword(rawPasscode);
    currentSeq++;

    if (isCommit) {
      const newTeamDoc = new Team({
        teamId: assignedTeamId,
        teamName: teamData.teamName,
        university: teamData.university,
        deskNumber: `Desk ${assignedTeamId.replace('PXR-2026-', '')}`,
        passwordHash: passHash,
        leader: teamData.leader,
        members: teamData.fullRoster,
        formSubmittedAt: teamData.formSubmittedAt,
        status: 'active',
        scores: {
          round1: { total: 0, isLocked: false },
          round2: { total: 0, isLocked: false },
          round3: { total: 0, isLocked: false }
        }
      });

      await newTeamDoc.save();
      console.log(`  [COMMITTED] ${assignedTeamId} | ${teamData.teamName.padEnd(24)} | ${teamData.rawUniversity} (${teamData.university}) | Leader: ${teamData.leader.fullName}`);
    } else {
      console.log(`  [WOULD IMPORT] ${assignedTeamId} | ${teamData.teamName.padEnd(24)} | ${teamData.rawUniversity} (${teamData.university}) | Leader: ${teamData.leader.fullName}`);
    }

    newlyCreatedCredentials.push({
      teamName: teamData.teamName,
      teamId: assignedTeamId,
      leaderEmail: teamData.leader.email,
      rawPassword: rawPasscode
    });
  }

  // Updated teams
  for (const item of teamsToUpdate) {
    item.doc.leader = item.teamData.leader;
    item.doc.members = item.teamData.fullRoster;
    item.doc.formSubmittedAt = item.teamData.formSubmittedAt;
    await item.doc.save();
    console.log(`  [UPDATED]   ${item.existingId} | ${item.teamData.teamName.padEnd(24)} | Updated leader and member roster`);
  }

  // Skipped existing
  if (teamsSkippedExisting.length > 0) {
    console.log('\n⚠️  EXISTING TEAMS (Skipped to prevent duplicate creation):');
    teamsSkippedExisting.forEach(item => {
      console.log(`  • Row ${item.rowNum}: Team "${item.teamName}" (${item.university}) already exists with Team ID ${item.existingTeamId} — skipped.`);
    });
    if (!isUpdate) {
      console.log('    (Tip: Run with --update to refresh existing records instead of skipping)');
    }
  }

  // Gender composition warnings
  console.log('\n───────────────────────────────────────────────────────────────────────────────');
  console.log('⚠️  GENDER COMPOSITION WARNINGS (Total: ' + genderWarnings.length + '):');
  console.log('───────────────────────────────────────────────────────────────────────────────');
  console.log('Notice: Google Form has no gender field. The 3-boys-1-girl rule cannot be enforced by this script.');
  genderWarnings.slice(0, 5).forEach(w => {
    console.log(`  • Row ${w.rowNum} [${w.teamName}]: ${w.warning}`);
  });
  if (genderWarnings.length > 5) {
    console.log(`  ... and ${genderWarnings.length - 5} more teams requiring manual gender composition verification.`);
  }

  // Credentials Export File (ONLY in --commit mode)
  let credentialsFilePath = null;
  if (isCommit && newlyCreatedCredentials.length > 0) {
    const timestampStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    credentialsFilePath = path.resolve(process.cwd(), `import-credentials-${timestampStr}.csv`);

    const header = 'Team Name,Team ID,Leader Email,Passcode\n';
    const rows = newlyCreatedCredentials.map(c => 
      `"${c.teamName.replace(/"/g, '""')}","${c.teamId}","${c.leaderEmail}","${c.rawPassword}"`
    ).join('\n');

    fs.writeFileSync(credentialsFilePath, header + rows + '\n', 'utf-8');
  }

  // Final Summary
  console.log('\n═══════════════════════════════════════════════════════════════════════════════');
  console.log('📊 IMPORT EXECUTION SUMMARY');
  console.log('═══════════════════════════════════════════════════════════════════════════════');
  console.log(`Total CSV Rows Processed:   ${records.length}`);
  console.log(`Successfully ${isCommit ? 'Imported' : 'Staged'}:        ${teamsToImport.length}`);
  if (isUpdate) console.log(`Updated Existing Records:   ${teamsToUpdate.length}`);
  console.log(`Skipped (Validation Fail):  ${invalidRows.length}`);
  console.log(`Skipped (Already in DB):    ${teamsSkippedExisting.length}`);
  console.log(`Gender Review Warnings:     ${genderWarnings.length}`);

  if (isCommit) {
    if (credentialsFilePath) {
      console.log('\n🔑 CREDENTIALS FILE GENERATED:');
      console.log(`   Path: ${credentialsFilePath}`);
      console.log('   ⚠️  Distribute these passcodes securely to team leaders, then delete or archive this file.');
      console.log('   Plaintext passwords were NOT printed to logs and are NOT stored in MongoDB.');
    }
    console.log('\n🎉 Database import completed successfully!');
  } else {
    console.log('\n💡 This was a PREVIEW pass. NO CHANGES WERE MADE TO THE DATABASE.');
    console.log('   To actually write records to MongoDB, re-run with the --commit flag:');
    console.log(`   node src/scripts/importTeamsFromCsv.js "${csvFileArg}" --commit\n`);
  }
}

// Global invocation with clean disconnect
if (process.argv[1] && (process.argv[1].endsWith('importTeamsFromCsv.js') || process.argv[1].includes('importTeamsFromCsv'))) {
  main()
    .catch(err => {
      console.error('\n❌ Fatal execution error:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB cleanly.\n');
      }
    });
}
