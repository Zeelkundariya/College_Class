import PDFDocument from 'pdfkit';

/**
 * Generates an official technical participation certificate in PDF format.
 *
 * @param {Object} team - The team mongoose document
 * @param {Object} [member] - Optional specific student member
 * @param {WritableStream} res - Express response stream
 */
export function generateCertificatePdf(team, member, res) {
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 40,
    info: {
      Title: `PixelRush_Certificate_${team.teamId}`,
      Author: 'CodingGita Hackathon Committee',
      Subject: 'Official Hackathon Participation & Achievement Certificate',
    }
  });

  doc.pipe(res);

  // Decorative border
  doc.rect(25, 25, 792, 545).lineWidth(2).strokeColor('#121215').stroke();
  doc.rect(29, 29, 784, 537).lineWidth(0.75).strokeColor('#D97706').stroke();
  doc.rect(33, 33, 776, 529).lineWidth(0.5).strokeColor('#E2E8F0').stroke();

  // Header Title
  doc.fontSize(12).font('Courier-Bold').fillColor('#B45309').text('CODINGGITA HACKATHON JURY & EVALUATION COUNCIL', 50, 60, { align: 'center' });
  doc.fontSize(28).font('Helvetica-Bold').fillColor('#121215').text('CERTIFICATE OF PARTICIPATION', 50, 85, { align: 'center' });
  doc.fontSize(13).font('Courier').fillColor('#4A4742').text('PIXELRUSH HACKATHON 2026 // ENGINEERING EXCELLENCE', 50, 125, { align: 'center' });

  doc.moveTo(150, 150).lineTo(692, 150).lineWidth(1).strokeColor('#D97706').stroke();

  // Recipient Statement
  doc.fontSize(12).font('Helvetica').fillColor('#4B5563').text('This credential certifies that', 50, 175, { align: 'center' });

  const recipientName = member?.name || team.teamName || 'Hackathon Participant';
  doc.fontSize(26).font('Helvetica-Bold').fillColor('#0F172A').text(recipientName.toUpperCase(), 50, 205, { align: 'center' });

  const teamSubtitle = member
    ? `representing Team ${team.teamName} [${team.teamId}]`
    : `Team Identifier: ${team.teamId}`;
  doc.fontSize(12).font('Courier-Bold').fillColor('#D97706').text(teamSubtitle, 50, 245, { align: 'center' });

  // Body Paragraph
  const trackName = team.track || team.assignedMentor?.track || 'UI Architecture & Frontend Systems';
  doc.fontSize(11).font('Helvetica').fillColor('#374151').text(
    `has successfully engineered and demonstrated exceptional software craftsmanship in the ${trackName} track during the 36-hour PixelRush Hackathon, meeting all technical milestones and rigorous architectural standards.`,
    120,
    275,
    { align: 'center', width: 602, lineGap: 4 }
  );

  // Metadata Grid
  const certId = `CERT-PR26-${team.teamId}-${member?.email ? Buffer.from(member.email).toString('hex').slice(0, 6).toUpperCase() : 'ALL'}`;
  const issueDate = new Date().toISOString().split('T')[0];

  const metaBoxY = 365;
  doc.rect(140, metaBoxY, 562, 50).fillAndStroke('#FAF8F5', '#E2E8F0');
  
  doc.fontSize(8).font('Courier-Bold').fillColor('#7A766F');
  doc.text('CREDENTIAL ID', 160, metaBoxY + 12);
  doc.text('ISSUE DATE', 380, metaBoxY + 12);
  doc.text('STATUS', 540, metaBoxY + 12);

  doc.fontSize(10).font('Courier-Bold').fillColor('#121215');
  doc.text(certId, 160, metaBoxY + 26);
  doc.text(issueDate, 380, metaBoxY + 26);
  doc.fillColor('#059669').text('VERIFIED & ACTIVE', 540, metaBoxY + 26);

  // Signatures
  const sigY = 460;
  doc.moveTo(120, sigY).lineTo(300, sigY).lineWidth(1).strokeColor('#2D2B30').stroke();
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#121215').text('Head of Technology', 120, sigY + 8, { width: 180, align: 'center' });
  doc.fontSize(8).font('Courier').fillColor('#7A766F').text('CodingGita Council', 120, sigY + 22, { width: 180, align: 'center' });

  doc.moveTo(542, sigY).lineTo(722, sigY).lineWidth(1).strokeColor('#2D2B30').stroke();
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#121215').text('Lead Jury & Mentor', 542, sigY + 8, { width: 180, align: 'center' });
  doc.fontSize(8).font('Courier').fillColor('#7A766F').text(team.assignedMentor?.name || 'Academic Jury', 542, sigY + 22, { width: 180, align: 'center' });

  doc.end();
}
