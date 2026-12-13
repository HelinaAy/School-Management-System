const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      required: true,
      unique: true,
    },
    permissions: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Role', roleSchema);