import mongoose from 'mongoose';

export interface INote extends mongoose.Document {
  title: string;
  content: string; // Plain text or base64 data
  tags: string[];
  type: 'text' | 'image' | 'pdf'; // Type of note
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    tags: { type: [String], default: [] },
    type: { type: String, enum: ['text', 'image', 'pdf'], default: 'text' },
  },
  { timestamps: true }
);

export default mongoose.models.Note || mongoose.model<INote>('Note', NoteSchema);
