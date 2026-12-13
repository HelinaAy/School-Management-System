const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema(
  {
    gradeName: { type: String, required: [true, 'Grade name is required'], unique: true, trim: true },
    teachers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // A student is "enrolled" in a subject through the grade they belong to
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Grade', gradeSchema);