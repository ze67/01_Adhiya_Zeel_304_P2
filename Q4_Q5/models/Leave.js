import mongoose from 'mongoose';

const leaveSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
  date: { type: Date, required: true },
  reason: { type: String, required: true, trim: true },
  granted: { type: Boolean, default: null }, // null = pending, true = yes, false = no
}, { timestamps: true });

export default mongoose.model('Leave', leaveSchema);