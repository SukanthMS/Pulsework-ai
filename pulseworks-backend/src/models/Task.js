const mongoose = require('mongoose');

// Schema for PulseWorks AI tasks linked to a User
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters.'],
      maxlength: [100, 'Title must be 100 characters or fewer.'],
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters.'],
      maxlength: [500, 'Description must be 500 characters or fewer.'],
    },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'done'],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required.'],
    },
    attachmentUrl: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: (value) => !value || value.startsWith('https://'),
        message: 'Attachment URL must be an HTTPS URL.',
      },
    },
    aiSummary: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'AI summary must be 1000 characters or fewer.'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy user ID is required.'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Task', taskSchema);
