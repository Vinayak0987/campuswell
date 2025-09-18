const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Core Appointment Information
  student: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Student ID is required'],
    index: true,
  },
  counselor: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Counselor ID is required'],
    index: true,
  },
  
  // Appointment Details
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required'],
    index: true,
  },
  duration: {
    type: Number,
    default: 60, // Duration in minutes
    min: [15, 'Appointment must be at least 15 minutes'],
    max: [120, 'Appointment cannot exceed 2 hours'],
  },
  
  // Appointment Type
  type: {
    type: String,
    enum: ['initial-consultation', 'follow-up', 'crisis-support', 'group-session', 'assessment'],
    default: 'initial-consultation',
  },
  
  // Meeting Format
  format: {
    type: String,
    enum: ['in-person', 'video-call', 'phone-call'],
    default: 'in-person',
  },
  
  // Location Information
  location: {
    building: String,
    room: String,
    campus: String,
    address: String,
    // For virtual appointments
    meetingLink: String,
    meetingId: String,
    meetingPassword: String,
  },
  
  // Status Management
  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show', 'rescheduled'],
    default: 'scheduled',
    index: true,
  },
  
  // Reason for Appointment
  reason: {
    primary: {
      type: String,
      enum: [
        'anxiety',
        'depression',
        'stress-management',
        'academic-concerns',
        'relationship-issues',
        'family-problems',
        'grief-loss',
        'trauma',
        'eating-concerns',
        'substance-use',
        'identity-sexuality',
        'crisis-support',
        'general-wellness',
        'other'
      ],
      required: [true, 'Primary reason is required'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
  },
  
  // Preparation and Notes
  preparation: {
    studentNotes: {
      type: String,
      maxlength: [1000, 'Student notes cannot exceed 1000 characters'],
    },
    counselorNotes: {
      type: String,
      maxlength: [1000, 'Counselor notes cannot exceed 1000 characters'],
      select: false, // Only accessible to counselor
    },
    goals: [String],
    questionsToDiscuss: [String],
  },
  
  // Session Information (Post-appointment)
  session: {
    startTime: Date,
    endTime: Date,
    actualDuration: Number, // In minutes
    attendanceStatus: {
      student: {
        type: String,
        enum: ['present', 'late', 'absent'],
      },
      counselor: {
        type: String,
        enum: ['present', 'late', 'absent'],
      },
    },
    sessionNotes: {
      type: String,
      select: false, // Confidential
    },
    outcomes: [{
      type: String,
      enum: ['goals-discussed', 'action-plan-created', 'referral-made', 'follow-up-scheduled', 'crisis-addressed'],
    }],
    followUpRequired: {
      type: Boolean,
      default: false,
    },
    nextAppointmentSuggested: Date,
  },
  
  // Notifications and Reminders
  notifications: {
    confirmationSent: {
      type: Boolean,
      default: false,
    },
    remindersSent: [{
      type: {
        type: String,
        enum: ['24-hour', '2-hour', '30-minute'],
      },
      sentAt: Date,
      delivered: Boolean,
    }],
    lastReminderSent: Date,
  },
  
  // Cancellation/Rescheduling Information
  cancellation: {
    cancelledBy: {
      type: String,
      enum: ['student', 'counselor', 'system'],
    },
    cancelledAt: Date,
    reason: String,
    refundIssued: Boolean,
    feeApplied: Boolean,
  },
  
  rescheduling: {
    originalDate: Date,
    rescheduledBy: {
      type: String,
      enum: ['student', 'counselor', 'system'],
    },
    rescheduledAt: Date,
    reason: String,
    reschedulingCount: {
      type: Number,
      default: 0,
    },
  },
  
  // Billing and Payment (if applicable)
  billing: {
    cost: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    insuranceCovered: {
      type: Boolean,
      default: false,
    },
    paymentStatus: {
      type: String,
      enum: ['not-required', 'pending', 'paid', 'refunded'],
      default: 'not-required',
    },
    paymentMethod: String,
  },
  
  // Integration Data
  externalIds: {
    calendarEventId: String, // Google Calendar, Outlook, etc.
    zoomMeetingId: String,
    teamsId: String,
  },
  
  // System Information
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  
  // Metadata
  metadata: {
    source: {
      type: String,
      enum: ['web', 'mobile-app', 'phone', 'walk-in', 'referral'],
      default: 'web',
    },
    userAgent: String,
    ipAddress: String,
    referralSource: String,
  },
});

// Indexes for performance
appointmentSchema.index({ appointmentDate: 1, status: 1 });
appointmentSchema.index({ student: 1, appointmentDate: -1 });
appointmentSchema.index({ counselor: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1, appointmentDate: 1 });
appointmentSchema.index({ 'reason.primary': 1, appointmentDate: -1 });
appointmentSchema.index({ createdAt: -1 });

// Compound indexes for complex queries
appointmentSchema.index({ counselor: 1, appointmentDate: 1, status: 1 });
appointmentSchema.index({ appointmentDate: 1, format: 1, status: 1 });

// Pre-save middleware to update timestamps
appointmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for appointment end time
appointmentSchema.virtual('endTime').get(function() {
  if (this.appointmentDate && this.duration) {
    return new Date(this.appointmentDate.getTime() + (this.duration * 60 * 1000));
  }
  return null;
});

// Virtual for time until appointment
appointmentSchema.virtual('timeUntilAppointment').get(function() {
  if (this.appointmentDate) {
    return this.appointmentDate.getTime() - Date.now();
  }
  return null;
});

// Static method to check counselor availability
appointmentSchema.statics.checkAvailability = async function(counselorId, startTime, duration = 60) {
  const endTime = new Date(startTime.getTime() + (duration * 60 * 1000));
  
  const conflictingAppointments = await this.find({
    counselor: counselorId,
    status: { $in: ['scheduled', 'confirmed', 'in-progress'] },
    $or: [
      // Appointment starts during this slot
      {
        appointmentDate: {
          $gte: startTime,
          $lt: endTime,
        },
      },
      // Appointment ends during this slot
      {
        $expr: {
          $and: [
            { $lte: ['$appointmentDate', startTime] },
            { $gt: [{ $add: ['$appointmentDate', { $multiply: ['$duration', 60000] }] }, startTime] },
          ],
        },
      },
    ],
  });
  
  return conflictingAppointments.length === 0;
};

// Static method to get counselor schedule
appointmentSchema.statics.getCounselorSchedule = async function(counselorId, startDate, endDate) {
  return this.find({
    counselor: counselorId,
    appointmentDate: {
      $gte: startDate,
      $lte: endDate,
    },
    status: { $in: ['scheduled', 'confirmed', 'in-progress'] },
  })
  .populate('student', 'firstName lastName email')
  .sort({ appointmentDate: 1 });
};

// Static method to get student appointments
appointmentSchema.statics.getStudentAppointments = async function(studentId, status = null) {
  const filter = { student: studentId };
  if (status) {
    filter.status = status;
  }
  
  return this.find(filter)
    .populate('counselor', 'firstName lastName counselorInfo.specializations')
    .sort({ appointmentDate: -1 });
};

// Instance method to calculate actual duration
appointmentSchema.methods.calculateActualDuration = function() {
  if (this.session.startTime && this.session.endTime) {
    const durationMs = this.session.endTime.getTime() - this.session.startTime.getTime();
    this.session.actualDuration = Math.round(durationMs / (1000 * 60)); // Convert to minutes
    return this.session.actualDuration;
  }
  return null;
};

// Instance method to check if appointment is upcoming
appointmentSchema.methods.isUpcoming = function() {
  return this.appointmentDate > new Date() && ['scheduled', 'confirmed'].includes(this.status);
};

// Instance method to check if reminder is due
appointmentSchema.methods.isReminderDue = function(reminderType) {
  const now = new Date();
  const appointmentTime = this.appointmentDate;
  
  let reminderTime;
  switch (reminderType) {
    case '24-hour':
      reminderTime = new Date(appointmentTime.getTime() - (24 * 60 * 60 * 1000));
      break;
    case '2-hour':
      reminderTime = new Date(appointmentTime.getTime() - (2 * 60 * 60 * 1000));
      break;
    case '30-minute':
      reminderTime = new Date(appointmentTime.getTime() - (30 * 60 * 1000));
      break;
    default:
      return false;
  }
  
  // Check if reminder time has passed and reminder hasn't been sent
  const reminderSent = this.notifications.remindersSent.some(r => r.type === reminderType);
  return now >= reminderTime && !reminderSent;
};

// Instance method to mark appointment as completed
appointmentSchema.methods.markCompleted = async function(sessionData) {
  this.status = 'completed';
  this.session = {
    ...this.session,
    ...sessionData,
    endTime: sessionData.endTime || new Date(),
  };
  
  this.calculateActualDuration();
  await this.save();
  
  return this;
};

const Appointment = mongoose.model('Appointment', appointmentSchema);

module.exports = Appointment;