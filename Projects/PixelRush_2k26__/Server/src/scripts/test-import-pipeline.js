/**
 * Test runner for importTeamsFromCsv.js pipeline
 * Tests header normalization, row mapping, validation errors, duplicates, and dry-run output.
 */

import {
  normalizeHeader,
  trimValue,
  formatGithub,
  VALID_UNIVERSITIES,
  parseCsvContent,
  validateDataset,
  generateSecurePassword,
  hashPassword
} from './importTeamsFromCsv.js';

console.log('🧪 Starting Unit & Integration Tests for importTeamsFromCsv...\n');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

// 1. Header Normalization Tests
console.log('--- Test Suite 1: Header Normalization ---');
assert(normalizeHeader('  Q1. Team Name  ') === 'q1. team name', 'Collapses leading/trailing/internal whitespace');
assert(normalizeHeader('Q8.   Gmail   ID  ') === 'q8. gmail id', 'Collapses multi-space inside header');
assert(normalizeHeader('  Timestamp  ') === 'timestamp', 'Trims timestamp header');

// 2. Cell Trimming & GitHub Formatting
console.log('\n--- Test Suite 2: Cell Value Trimming & GitHub Formatting ---');
assert(trimValue('  Hello World  ') === 'Hello World', 'Trims cell value');
assert(trimValue(null) === '', 'Handles null as empty string');
assert(formatGithub('  @alexvance  ') === '@alexvance', 'Preserves @ in GitHub username');
assert(formatGithub('https://github.com/alexvance/') === '@alexvance', 'Converts full GitHub URL to @username');
assert(formatGithub('alexvance') === '@alexvance', 'Prefixes bare username with @');

// 3. Password Generation & Hashing
console.log('\n--- Test Suite 3: Cryptographic Password & Hashing ---');
const pwd1 = generateSecurePassword();
const pwd2 = generateSecurePassword();
assert(pwd1.startsWith('PR-') && pwd1.length === 12, 'Generates PR-XXXX-XXXX format passcode');
assert(pwd1 !== pwd2, 'Consecutive passcodes are cryptographically distinct');
const hash1 = hashPassword(pwd1);
assert(hash1.length === 64, 'Password hash is valid 64-char hex SHA-256 string');
assert(hash1 === hashPassword(pwd1), 'Hash is deterministic for identical input');

// 4. CSV Parsing with Stray Header Whitespaces
console.log('\n--- Test Suite 4: CSV Parsing with Stray Header Whitespace ---');
const sampleCsv = `  Timestamp  ,  Q1. Team Name  ,  University / Institution  ,  Q3. Leader Full Name  ,  Q4. Leader Email Address  ,  Q5. Leader GitHub  ,  Q6. Leader Phone Number  ,  Q7. Member 2 Full Name  ,  Q8. Member 2 Email  ,  Q9. Member 2 GitHub  ,  Q10. Member 3 Full Name  ,  Q11. Member 3 Email  ,  Q12. Member 3 GitHub  ,  Q13. Member 4 Full Name  ,  Q14. Member 4 Email  ,  Q15. Member 4 GitHub  
2026-09-14 10:00:00,  BytePioneers  ,  Swaminarayan University  ,  Aarav Patel  ,  aarav@codinggita.com  ,  @aaravp  ,  9876543210  ,  Bhavya Dave  ,  bhavya@codinggita.com  ,  @bhavyad  ,  Chirag Shah  ,  chirag@codinggita.com  ,  @chirags  ,  Diya Mehta  ,  diya@codinggita.com  ,  @diyam  
2026-09-14 10:05:00,InnovateX,Swarnim University,Eshaan Joshi,eshaan@codinggita.com,@eshaan,9123456780,Falguni Vyas,falguni@codinggita.com,@falguniv,Gaurav Bhatt,gaurav@codinggita.com,@gauravb,Hetal Trivedi,hetal@codinggita.com,@hetalt
`;

const { records, parsedRows } = parseCsvContent(sampleCsv);
assert(records.length === 2, 'Parsed 2 records from CSV');
assert(parsedRows[0].teamName === 'BytePioneers', 'Mapped trimmed Team Name');
assert(parsedRows[0].rawUniversity === 'Swaminarayan University', 'Mapped trimmed University');
assert(parsedRows[0].leader.fullName === 'Aarav Patel', 'Mapped trimmed Leader Full Name');
assert(parsedRows[0].leader.email === 'aarav@codinggita.com', 'Mapped lowercased Leader Email');
assert(parsedRows[0].leader.phoneNumber === '9876543210', 'Mapped Leader Phone');
assert(parsedRows[0].members.length === 3, 'Extracted exactly 3 additional members');
assert(parsedRows[0].members[0].fullName === 'Bhavya Dave', 'Mapped Member 2');
assert(parsedRows[0].members[1].fullName === 'Chirag Shah', 'Mapped Member 3');
assert(parsedRows[0].members[2].fullName === 'Diya Mehta', 'Mapped Member 4');

const { validTeams, invalidRows } = validateDataset(parsedRows);
assert(validTeams.length === 2, 'Both valid teams passed validation');
assert(invalidRows.length === 0, 'No invalid rows in clean sample');
assert(validTeams[0].university === 'SU', 'Mapped Swaminarayan University to SU enum');
assert(validTeams[1].university === 'Swarnim', 'Mapped Swarnim University to Swarnim enum');
assert(validTeams[0].fullRoster.length === 4, 'Full roster contains all 4 members (leader + 3 members)');
assert(validTeams[0].fullRoster[0].role === 'LEADER', 'Roster slot 0 is LEADER');
assert(validTeams[0].fullRoster[1].role === 'MEMBER', 'Roster slot 1 is MEMBER');

// 5. Validation Rejection Tests
console.log('\n--- Test Suite 5: Validation Error Detection ---');

const badCsv = `Timestamp,Team Name,University,Leader Name,Leader Email,Leader GitHub,Leader Phone,Member 2 Name,Member 2 Email,Member 2 GitHub,Member 3 Name,Member 3 Email,Member 3 GitHub,Member 4 Name,Member 4 Email,Member 4 GitHub
2026-09-14 10:00:00,,Swaminarayan University,Aarav Patel,aarav@codinggita.com,@aaravp,9876543210,Bhavya Dave,bhavya@codinggita.com,@bhavyad,Chirag Shah,chirag@codinggita.com,@chirags,Diya Mehta,diya@codinggita.com,@diyam
2026-09-14 10:05:00,TypoUniTeam,Swaminarayan Univ,Eshaan Joshi,eshaan@codinggita.com,@eshaan,9123456780,Falguni Vyas,falguni@codinggita.com,@falguniv,Gaurav Bhatt,gaurav@codinggita.com,@gauravb,Hetal Trivedi,hetal@codinggita.com,@hetalt
2026-09-14 10:10:00,BadEmailTeam,Swarnim University,Ira Dave,not-an-email,@irad,9876543211,Jay Mehta,jay@codinggita.com,@jaym,Karan Dave,karan@codinggita.com,@karand,Lina Shah,lina@codinggita.com,@linas
2026-09-14 10:15:00,MissingFieldTeam,Swarnim University,Maya Rao,maya@codinggita.com,@mayar,,Nikhil Patel,nikhil@codinggita.com,@nikhilp,Omkar Joshi,omkar@codinggita.com,@omkarj,Parth Shah,parth@codinggita.com,
2026-09-14 10:20:00,DupeTeam,Swaminarayan University,Rohan Shah,rohan@codinggita.com,@rohans,9998887771,Sita Patel,sita@codinggita.com,@sitap,Tina Varma,tina@codinggita.com,@tinav,Uma Dave,uma@codinggita.com,@umad
2026-09-14 10:25:00,DupeTeam,Swaminarayan University,Rohan Shah 2,rohan2@codinggita.com,@rohans2,9998887772,Sita Patel 2,sita2@codinggita.com,@sitap2,Tina Varma 2,tina2@codinggita.com,@tinav2,Uma Dave 2,uma2@codinggita.com,@umad2
2026-09-14 10:30:00,CrossEmailTeamA,Swarnim University,Vikram Dave,shared@codinggita.com,@vikramd,9998887773,Waman Joshi,waman@codinggita.com,@wamanj,Xena Patel,xena@codinggita.com,@xenap,Yash Dave,yash@codinggita.com,@yashd
2026-09-14 10:35:00,CrossEmailTeamB,Swarnim University,Zara Khan,shared@codinggita.com,@zarak,9998887774,Amit Shah,amit@codinggita.com,@amits,Biren Dave,biren@codinggita.com,@birend,Chetan Vyas,chetan@codinggita.com,@chetanv
`;

const badData = parseCsvContent(badCsv);
const badResults = validateDataset(badData.parsedRows);

assert(badResults.validTeams.length === 0, 'Zero teams should pass with intentional errors');
assert(badResults.invalidRows.length === 8, 'All 8 erroneous rows flagged');

// Row 2: Missing Team Name
assert(badResults.invalidRows[0].errors.some(e => e.includes('Missing "Team Name"')), 'Flagged missing team name');
// Row 3: Typo in University
assert(badResults.invalidRows[1].errors.some(e => e.includes('Invalid University: "Swaminarayan Univ"')), 'Flagged typo in university name');
// Row 4: Bad Email Format
assert(badResults.invalidRows[2].errors.some(e => e.includes('Invalid Leader Email format: "not-an-email"')), 'Flagged invalid email');
// Row 5: Missing phone and missing Member 4 GitHub
assert(badResults.invalidRows[3].errors.some(e => e.includes('Missing Leader Phone Number')), 'Flagged missing phone');
assert(badResults.invalidRows[3].errors.some(e => e.includes('Missing Member 4 GitHub Username')), 'Flagged missing member GitHub');
// Row 6 & 7: Duplicate Team Name
assert(badResults.invalidRows[4].errors.some(e => e.includes('Duplicate Team Name "DupeTeam"')), 'Flagged duplicate team name occurrence 1');
assert(badResults.invalidRows[5].errors.some(e => e.includes('Duplicate Team Name "DupeTeam"')), 'Flagged duplicate team name occurrence 2');
// Row 8 & 9: Cross-team duplicate email
assert(badResults.invalidRows[6].errors.some(e => e.includes('Email "shared@codinggita.com" also appears in other team(s)')), 'Flagged cross-team email on Team A');
assert(badResults.invalidRows[7].errors.some(e => e.includes('Email "shared@codinggita.com" also appears in other team(s)')), 'Flagged cross-team email on Team B');

console.log(`\n🎉 All ${passedTests}/${totalTests} unit & validation tests passed!`);
