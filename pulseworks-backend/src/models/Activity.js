const mongoose = require('mongoose');

// Schema for live workspace activity feed events and notification chat messages
const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['activity', 'chat'],
      required: true,
    },
    action: {
      type: String,
      default: '',
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required.'],
      trim: true,
      minlength: [1, 'Message cannot be empty.'],
      maxlength: [500, 'Message must be 500 characters or fewer.'],
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorName: {
      type: String,
      required: true,
      trim: true,
    },
    actorRole: {
      type: String,
      enum: ['admin', 'member'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Activity', activitySchema);
