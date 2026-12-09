import mongoose from 'mongoose';

const ProblemStatementSchema = new mongoose.Schema({
  problemId: { type: String, required: true, unique: true, uppercase: true },
  title: { type: String, required: true },
  track: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  specs: [{ type: String }],
  deliverables: [{ type: String }],
  tags: [{ type: String }],
  isLocked: { type: Boolean, default: false },
  pdfAttachment: {
    filename: { type: String, default: null },
    originalName: { type: String, default: null },
    url: { type: String, default: null },
    sizeBytes: { type: Number, default: 0 },
    uploadedAt: { type: Date, default: null }
  }
}, { timestamps: true });

export const ProblemStatement = mongoose.models.ProblemStatement || mongoose.model('ProblemStatement', ProblemStatementSchema);
