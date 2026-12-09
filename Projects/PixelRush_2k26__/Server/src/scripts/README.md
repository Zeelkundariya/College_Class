# PixelRush 2026 — CSV Bulk-Import Pipeline

Administrative CLI tool for onboarding student teams from Google Forms / Google Sheets CSV response exports into MongoDB.

---

## 1. Quick Start

### Step 1: Preview Import (Dry-Run Mode — Safe Default)
Always run a preview first. This parses, normalizes, validates every row, and checks MongoDB without modifying the database.
```bash
node src/scripts/importTeamsFromCsv.js path/to/responses.csv
```

### Step 2: Commit Import (Writes to MongoDB)
When the validation preview report shows zero critical errors or acceptable warnings, commit the teams to MongoDB:
```bash
node src/scripts/importTeamsFromCsv.js path/to/responses.csv --commit
```

### Step 3: Update Existing Records (Optional)
By default, existing teams (matched by `Team Name` and `University`) are skipped to prevent overwriting. To update rosters for existing teams, pass `--update`:
```bash
node src/scripts/importTeamsFromCsv.js path/to/responses.csv --commit --update
```

---

## 2. Credentials & Security

During `--commit` mode:
- Team IDs are generated sequentially in order of import (e.g. `PXR-2026-001`, `PXR-2026-002`, ...).
- Passcodes are cryptographically generated using `node:crypto.randomBytes(4)` (format: `PR-XXXX-XXXX`).
- Passcodes are hashed with SHA-256 + secret salt before storing in MongoDB.
- Plaintext passcodes are **NEVER** printed to console or logs, and are **NEVER** stored in MongoDB.
- Plaintext credentials are saved locally to a timestamped file:
  ```
  import-credentials-YYYY-MM-DDTHH-MM-SS.csv
  ```
  Format:
  ```csv
  Team Name,Team ID,Leader Email,Passcode
  "BytePioneers","PXR-2026-001","aarav@codinggita.com","PR-7F3A-9B2C"
  ```
- **Action Required**: Distribute passcodes to team leaders securely, then delete or archive the credentials CSV.

---

## 3. Google Form Column Header Normalization

Google Forms exports frequently contain inconsistent whitespace (e.g. `"  Q1. Team Name  "`, `"Q8.  Gmail ID"`).

The script normalizes all column headers by:
1. Stripping leading and trailing whitespace
2. Collapsing multiple internal spaces into a single space
3. Lowercasing for case-insensitive regular expression pattern matching

### Expected Columns
| Question | Mapped Property | Validation Rule |
|---|---|---|
| **Timestamp** | `formSubmittedAt` | Parsed as ISO Date (or defaults to current time) |
| **Team Name** | `teamName` | Required, non-empty, unique across CSV |
| **University / Institution** | `university` | Must be exactly `"Swaminarayan University"` (maps to `'SU'`) or `"Swarnim University"` (maps to `'Swarnim'`). Typos/variants are rejected. |
| **Leader Full Name** | `leader.fullName` | Required |
| **Leader Email** | `leader.email` | Required, valid email format regex |
| **Leader GitHub** | `leader.githubUsername` | Required, auto-formatted to `@username` |
| **Leader Phone Number** | `leader.phoneNumber` | Required |
| **Member 2 Full Name** | `members[0].fullName` | Required |
| **Member 2 Email** | `members[0].email` | Required, valid email format regex |
| **Member 2 GitHub** | `members[0].githubUsername` | Required, auto-formatted to `@username` |
| **Member 3 Full Name** | `members[1].fullName` | Required |
| **Member 3 Email** | `members[1].email` | Required, valid email format regex |
| **Member 3 GitHub** | `members[1].githubUsername` | Required, auto-formatted to `@username` |
| **Member 4 Full Name** | `members[2].fullName` | Required |
| **Member 4 Email** | `members[2].email` | Required, valid email format regex |
| **Member 4 GitHub** | `members[2].githubUsername` | Required, auto-formatted to `@username` |

---

## 4. Gender Field Decision: Flag, Don't Silently Skip

> [!WARNING]
> **Gender Composition (3 Boys + 1 Girl Mandatory Rule)**:
> The standard Google Form response export does not have a gender question. The import pipeline **CANNOT** automatically verify gender composition.
>
> The script explicitly outputs a warning for every imported team:
> `Gender composition not verifiable from form data — manual verification required`

### Two Operational Options:
1. **Option A (Form Update)**:
   Add a mandatory "Gender" question for each of the 4 team members to the Google Form immediately. Re-export responses and run the import with automated gender checking.
2. **Option B (Manual Verification)**:
   Acknowledge that this rule is enforced socially/by self-attestation when teams form. Event administrators can review and tick off verified rosters on-site in the Admin Dashboard during check-in.

---

## 5. Automated Tests

To run the unit and validation tests against simulated edge cases and header whitespace variations:
```bash
node src/scripts/test-import-pipeline.js
```
