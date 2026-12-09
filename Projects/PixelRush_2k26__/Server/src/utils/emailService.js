import nodemailer from 'nodemailer';

// Configure transporter if SMTP credentials are provided in env; otherwise simulate
let transporter = null;

if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

/**
 * Dispatch official HTML email to onboarded mentor with generated credentials
 */
export async function sendMentorOnboardingEmail(arg1, arg2) {
  let to, mentorName, generatedPassword, track, loginUrl;
  if (typeof arg1 === 'string') {
    to = arg1;
    mentorName = arg2?.name || arg2?.mentorName;
    generatedPassword = arg2?.password || arg2?.generatedPassword;
    track = arg2?.track;
    loginUrl = arg2?.portalUrl || arg2?.loginUrl || 'http://localhost:5173/pixelmento/login';
  } else {
    to = arg1.to || arg1.email;
    mentorName = arg1.mentorName || arg1.name;
    generatedPassword = arg1.generatedPassword || arg1.password;
    track = arg1.track;
    loginUrl = arg1.loginUrl || arg1.portalUrl || 'http://localhost:5173/pixelmento/login';
  }
  const subject = 'Official Mentor Appointment & Access Credentials — PixelRush 2026';
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background-color: #F5F2EB; margin: 0; padding: 30px; color: #1C1917; }
        .card { max-width: 540px; margin: 0 auto; background-color: #FAF8F5; border: 1px solid #D8D2C4; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
        .header { border-bottom: 2px solid #D97706; padding-bottom: 16px; margin-bottom: 24px; }
        .tag { font-family: "Courier New", monospace; font-size: 11px; font-weight: bold; color: #D97706; letter-spacing: 0.08em; }
        .title { font-family: "Courier New", monospace; font-size: 20px; font-weight: bold; margin: 6px 0 0 0; }
        .box { background-color: #F5F2EB; border: 1px solid #D8D2C4; padding: 16px; margin: 20px 0; font-family: "Courier New", monospace; }
        .cred-label { font-size: 11px; color: #78716C; margin-bottom: 4px; }
        .cred-value { font-size: 15px; font-weight: bold; color: #1C1917; }
        .btn { display: inline-block; background-color: #D97706; color: #FFFFFF !important; font-family: "Courier New", monospace; font-weight: bold; font-size: 13px; text-decoration: none; padding: 12px 24px; border: 1px solid #B45309; margin-top: 16px; }
        .footer { font-size: 11px; color: #A8A29E; font-family: "Courier New", monospace; margin-top: 24px; border-top: 1px dashed #D8D2C4; padding-top: 16px; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <div class="tag">[OFFICIAL FACULTY & MENTOR DISPATCH]</div>
          <div class="title">PixelRush 2026 // Mentor Access</div>
        </div>
        <p>Dear <strong>${mentorName}</strong>,</p>
        <p>You have been officially onboarded as an evaluator and floor mentor for the <strong>${track}</strong> track at PixelRush.</p>
        
        <div class="box">
          <div class="cred-label">AUTHORIZED MENTOR EMAIL:</div>
          <div class="cred-value" style="margin-bottom: 12px;">${to}</div>
          <div class="cred-label">TEMPORARY AUTHORIZATION KEY:</div>
          <div class="cred-value" style="color: #B45309; letter-spacing: 0.06em;">${generatedPassword}</div>
        </div>

        <p>Use these credentials to log into the real-time Mentor SOS Queue and Evaluation Terminal:</p>
        <a href="${loginUrl}" class="btn">ACCESS MENTOR TERMINAL →</a>

        <div class="footer">
          CODINGGITA HACKATHON OPERATIONS • SYSTEM GENERATED NOTIFICATION<br>
          For floor dispatch emergencies, contact central command desk.
        </div>
      </div>
    </body>
    </html>
  `;

  if (transporter) {
    return transporter.sendMail({
      from: process.env.EMAIL_FROM || '"PixelRush Central Command" <noreply@codinggita.com>',
      to,
      subject,
      html: htmlContent
    });
  } else {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`✉️ [SIMULATED EMAIL DISPATCH] Mentor Onboarding`);
    console.log(`To: ${to} (${mentorName})`);
    console.log(`Track: ${track}`);
    console.log(`Password: ${generatedPassword}`);
    console.log(`Login URL: ${loginUrl}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    return { success: true, simulated: true };
  }
}

/**
 * Dispatch notification email when a team is reassigned to a new mentor
 */
export async function sendTeamMentorReassignmentEmail({ to, teamName, mentorName, track }) {
  const subject = `Mentor Assignment Update: ${teamName} — PixelRush 2026`;
  const htmlContent = `
    <div style="font-family: monospace; background: #F5F2EB; padding: 24px;">
      <div style="background: #FAF8F5; border: 1px solid #D8D2C4; padding: 24px; max-width: 500px; margin: 0 auto;">
        <h3 style="margin-top: 0; color: #D97706;">[MENTOR ASSIGNMENT UPDATE]</h3>
        <p>Team <strong>${teamName}</strong>,</p>
        <p>Your team has been officially assigned to <strong>${mentorName}</strong> (${track}) by Hackathon Central Command.</p>
        <p>Your mentor can be summoned to your designated floor desk anytime using the <strong>[SOS / Request Mentor]</strong> button on your Team Dashboard.</p>
      </div>
    </div>
  `;

  if (transporter) {
    return transporter.sendMail({
      from: process.env.EMAIL_FROM || '"PixelRush Central Command" <noreply@codinggita.com>',
      to,
      subject,
      html: htmlContent
    });
  } else {
    console.log(`✉️ [SIMULATED EMAIL DISPATCH] Team Mentor Assignment -> ${to} (Mentor: ${mentorName})`);
    return { success: true, simulated: true };
  }
}

// Aliases
export const sendMentorWelcomeEmail = sendMentorOnboardingEmail;
export async function sendTeamAssignmentNotification(to, info) {
  return sendTeamMentorReassignmentEmail({
    to,
    teamName: info.assignedTeams ? info.assignedTeams.join(', ') : 'Assigned Roster',
    mentorName: info.mentorName,
    track: info.track || 'Track Evaluation'
  });
}
