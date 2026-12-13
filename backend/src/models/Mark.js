const mongoose = require('mongoose');

const markSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    grade: { type: mongoose.Schema.Types.ObjectId, ref: 'Grade', required: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    marks: {
      type: Number,
      required: [true, 'Marks are required'],
      min: [0, 'Marks cannot be below 0'],
      max: [100, 'Marks cannot exceed 100'],
    },
  },
  { timestamps: true }
);

// One mark per student per subject
markSchema.index({ student: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model('Mark', markSchema);