const Appointment = require('../models/Appointment');
const User = require('../models/User');

// @desc    Get appointments for current user
// @route   GET /api/appointments
// @access  Private
const getMyAppointments = async (req, res, next) => {
  try {
    const {
      status,
      limit = 20,
      skip = 0,
      upcoming = false,
      past = false
    } = req.query;

    let filter = {};
    
    // Filter by user role
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'counselor') {
      filter.counselor = req.user._id;
    } else {
      return res.status(403).json({
        success: false,
        error: 'Invalid user role for appointments',
      });
    }

    // Status filter
    if (status) {
      filter.status = status;
    }

    // Time-based filters
    const now = new Date();
    if (upcoming) {
      filter.appointmentDate = { $gte: now };
      filter.status = { $in: ['scheduled', 'confirmed'] };
    } else if (past) {
      filter.appointmentDate = { $lt: now };
    }

    const appointments = await Appointment.find(filter)
      .populate('student', 'firstName lastName email personalInfo.phoneNumber')
      .populate('counselor', 'firstName lastName counselorInfo.specializations')
      .sort({ appointmentDate: upcoming ? 1 : -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const totalCount = await Appointment.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: 'Appointments retrieved successfully',
      data: {
        appointments,
        pagination: {
          current: Math.floor(skip / limit) + 1,
          total: Math.ceil(totalCount / limit),
          totalAppointments: totalCount,
          hasNext: skip + limit < totalCount,
          hasPrev: skip > 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get specific appointment details
// @route   GET /api/appointments/:id
// @access  Private (own appointments or counselor/admin)
const getAppointmentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    let filter = { _id: id };
    
    // Access control
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'counselor') {
      filter.counselor = req.user._id;
    }
    // Admins can access any appointment

    const appointment = await Appointment.findOne(filter)
      .populate('student', 'firstName lastName email personalInfo academicInfo')
      .populate('counselor', 'firstName lastName counselorInfo email');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found or access denied',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Appointment details retrieved successfully',
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Book new appointment
// @route   POST /api/appointments
// @access  Private (students)
const bookAppointment = async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        error: 'Only students can book appointments',
      });
    }

    const {
      counselor: counselorId,
      appointmentDate,
      duration = 60,
      type = 'initial-consultation',
      format = 'in-person',
      reason,
      preparation,
      location
    } = req.body;

    // Validation
    if (!counselorId || !appointmentDate) {
      return res.status(400).json({
        success: false,
        error: 'Counselor ID and appointment date are required',
      });
    }

    if (!reason || !reason.primary) {
      return res.status(400).json({
        success: false,
        error: 'Primary reason for appointment is required',
      });
    }

    const appointmentDateTime = new Date(appointmentDate);
    if (appointmentDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        error: 'Appointment must be scheduled for a future date',
      });
    }

    // Verify counselor exists and is active
    const counselor = await User.findOne({
      _id: counselorId,
      role: 'counselor',
      isActive: true,
    });

    if (!counselor) {
      return res.status(404).json({
        success: false,
        error: 'Counselor not found or inactive',
      });
    }

    // Check if counselor is accepting new clients
    if (!counselor.counselorInfo?.isAcceptingNewClients) {
      return res.status(400).json({
        success: false,
        error: 'Counselor is not currently accepting new clients',
      });
    }

    // Check availability
    const isAvailable = await Appointment.checkAvailability(
      counselorId,
      appointmentDateTime,
      duration
    );

    if (!isAvailable) {
      return res.status(409).json({
        success: false,
        error: 'The requested time slot is not available',
      });
    }

    // Check for student's existing pending/confirmed appointments
    const existingAppointment = await Appointment.findOne({
      student: req.user._id,
      status: { $in: ['scheduled', 'confirmed'] },
      appointmentDate: { $gte: new Date() },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        error: 'You already have a pending appointment. Please complete or cancel it before booking a new one.',
      });
    }

    // Create appointment
    const appointmentData = {
      student: req.user._id,
      counselor: counselorId,
      appointmentDate: appointmentDateTime,
      duration,
      type,
      format,
      reason,
      preparation: preparation || {},
      location: location || {},
      status: 'scheduled',
      metadata: {
        source: 'web',
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip,
      },
    };

    const appointment = await Appointment.create(appointmentData);

    // Populate the created appointment
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('student', 'firstName lastName email')
      .populate('counselor', 'firstName lastName counselorInfo.specializations');

    // TODO: Send confirmation emails/notifications
    // await sendAppointmentConfirmation(appointment);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: populatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private (own appointments or counselor)
const updateAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      appointmentDate,
      duration,
      format,
      location,
      preparation,
      status
    } = req.body;

    let filter = { _id: id };
    
    // Access control
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'counselor') {
      filter.counselor = req.user._id;
    }

    const appointment = await Appointment.findOne(filter);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found or access denied',
      });
    }

    // Only allow certain updates based on status
    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        error: 'Cannot modify completed or cancelled appointments',
      });
    }

    const updates = {};

    // Handle rescheduling
    if (appointmentDate) {
      const newDateTime = new Date(appointmentDate);
      if (newDateTime <= new Date()) {
        return res.status(400).json({
          success: false,
          error: 'New appointment date must be in the future',
        });
      }

      // Check availability for new time
      const isAvailable = await Appointment.checkAvailability(
        appointment.counselor,
        newDateTime,
        duration || appointment.duration
      );

      if (!isAvailable) {
        return res.status(409).json({
          success: false,
          error: 'The requested new time slot is not available',
        });
      }

      updates.rescheduling = {
        originalDate: appointment.appointmentDate,
        rescheduledBy: req.user.role,
        rescheduledAt: new Date(),
        reason: req.body.rescheduleReason || 'User requested',
        reschedulingCount: (appointment.rescheduling?.reschedulingCount || 0) + 1,
      };
      updates.appointmentDate = newDateTime;
      updates.status = 'rescheduled';
    }

    // Other updates
    if (duration) updates.duration = duration;
    if (format) updates.format = format;
    if (location) updates.location = { ...appointment.location, ...location };
    if (preparation) updates.preparation = { ...appointment.preparation, ...preparation };
    
    // Status updates (counselors can confirm, students can't)
    if (status && req.user.role === 'counselor') {
      updates.status = status;
      if (status === 'confirmed') {
        updates.notifications = {
          ...appointment.notifications,
          confirmationSent: true,
        };
      }
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('student', 'firstName lastName email')
      .populate('counselor', 'firstName lastName counselorInfo.specializations');

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully',
      data: updatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Private (own appointments)
const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    let filter = { _id: id };
    
    // Access control
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'counselor') {
      filter.counselor = req.user._id;
    }

    const appointment = await Appointment.findOne(filter);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found or access denied',
      });
    }

    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel completed or already cancelled appointments',
      });
    }

    // Check cancellation policy (e.g., 24-hour notice)
    const hoursUntilAppointment = (appointment.appointmentDate - new Date()) / (1000 * 60 * 60);
    let feeApplied = false;

    if (hoursUntilAppointment < 24 && req.user.role === 'student') {
      // Apply cancellation fee for late cancellations
      feeApplied = true;
    }

    const cancellation = {
      cancelledBy: req.user.role,
      cancelledAt: new Date(),
      reason: reason || 'No reason provided',
      feeApplied,
    };

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      {
        status: 'cancelled',
        cancellation,
      },
      { new: true }
    )
      .populate('student', 'firstName lastName email')
      .populate('counselor', 'firstName lastName');

    // TODO: Send cancellation notifications
    // await sendCancellationNotification(updatedAppointment);

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: {
        appointment: updatedAppointment,
        feeApplied,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available counselors
// @route   GET /api/appointments/counselors
// @access  Private (students)
const getAvailableCounselors = async (req, res, next) => {
  try {
    const {
      specialization,
      availableOn,
      limit = 20,
      skip = 0
    } = req.query;

    let filter = {
      role: 'counselor',
      isActive: true,
      'counselorInfo.isAcceptingNewClients': true,
    };

    if (specialization) {
      filter['counselorInfo.specializations'] = { $in: [specialization] };
    }

    const counselors = await User.find(filter)
      .select('firstName lastName counselorInfo email')
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort({ 'counselorInfo.specializations': 1, firstName: 1 });

    // If specific date requested, check availability
    if (availableOn) {
      const availableDate = new Date(availableOn);
      const counselorsWithAvailability = [];

      for (const counselor of counselors) {
        // Check if counselor has availability on the requested date
        // This is a simplified check - in a real system, you'd check their schedule
        const hasAvailability = await checkCounselorAvailability(counselor._id, availableDate);
        if (hasAvailability) {
          counselorsWithAvailability.push(counselor);
        }
      }

      return res.status(200).json({
        success: true,
        message: 'Available counselors retrieved successfully',
        data: {
          counselors: counselorsWithAvailability,
          date: availableDate,
        },
      });
    }

    const totalCount = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: 'Counselors retrieved successfully',
      data: {
        counselors,
        pagination: {
          current: Math.floor(skip / limit) + 1,
          total: Math.ceil(totalCount / limit),
          totalCounselors: totalCount,
          hasNext: skip + limit < totalCount,
          hasPrev: skip > 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get counselor availability
// @route   GET /api/appointments/availability/:counselorId
// @access  Private
const getCounselorAvailability = async (req, res, next) => {
  try {
    const { counselorId } = req.params;
    const {
      startDate = new Date(),
      endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      duration = 60
    } = req.query;

    // Verify counselor exists
    const counselor = await User.findOne({
      _id: counselorId,
      role: 'counselor',
      isActive: true,
    });

    if (!counselor) {
      return res.status(404).json({
        success: false,
        error: 'Counselor not found',
      });
    }

    // Get existing appointments
    const existingAppointments = await Appointment.getCounselorSchedule(
      counselorId,
      new Date(startDate),
      new Date(endDate)
    );

    // Generate available time slots
    const availableSlots = generateAvailableSlots(
      counselor.counselorInfo?.availability,
      existingAppointments,
      new Date(startDate),
      new Date(endDate),
      parseInt(duration)
    );

    res.status(200).json({
      success: true,
      message: 'Counselor availability retrieved successfully',
      data: {
        counselor: {
          id: counselor._id,
          name: counselor.fullName,
          specializations: counselor.counselorInfo?.specializations,
        },
        availability: {
          startDate,
          endDate,
          duration: parseInt(duration),
          availableSlots,
          totalSlots: availableSlots.length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Start appointment session (for counselors)
// @route   POST /api/appointments/:id/start
// @access  Private (counselors only)
const startAppointmentSession = async (req, res, next) => {
  try {
    if (req.user.role !== 'counselor') {
      return res.status(403).json({
        success: false,
        error: 'Only counselors can start appointment sessions',
      });
    }

    const { id } = req.params;

    const appointment = await Appointment.findOne({
      _id: id,
      counselor: req.user._id,
      status: { $in: ['scheduled', 'confirmed'] },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found or cannot be started',
      });
    }

    // Check if appointment time is appropriate (within 15 minutes of scheduled time)
    const now = new Date();
    const appointmentTime = appointment.appointmentDate;
    const timeDiff = Math.abs(now - appointmentTime) / (1000 * 60); // minutes

    if (timeDiff > 30) {
      return res.status(400).json({
        success: false,
        error: 'Appointment can only be started within 30 minutes of scheduled time',
      });
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      {
        status: 'in-progress',
        'session.startTime': now,
        'session.attendanceStatus.counselor': 'present',
      },
      { new: true }
    ).populate('student', 'firstName lastName email');

    res.status(200).json({
      success: true,
      message: 'Appointment session started successfully',
      data: updatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete appointment session
// @route   POST /api/appointments/:id/complete
// @access  Private (counselors only)
const completeAppointmentSession = async (req, res, next) => {
  try {
    if (req.user.role !== 'counselor') {
      return res.status(403).json({
        success: false,
        error: 'Only counselors can complete appointment sessions',
      });
    }

    const { id } = req.params;
    const {
      sessionNotes,
      outcomes = [],
      followUpRequired = false,
      nextAppointmentSuggested,
      studentAttendance = 'present'
    } = req.body;

    const appointment = await Appointment.findOne({
      _id: id,
      counselor: req.user._id,
      status: 'in-progress',
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Active appointment session not found',
      });
    }

    const sessionData = {
      endTime: new Date(),
      attendanceStatus: {
        student: studentAttendance,
        counselor: 'present',
      },
      sessionNotes,
      outcomes,
      followUpRequired,
      nextAppointmentSuggested: nextAppointmentSuggested ? new Date(nextAppointmentSuggested) : null,
    };

    const completedAppointment = await appointment.markCompleted(sessionData);

    res.status(200).json({
      success: true,
      message: 'Appointment session completed successfully',
      data: {
        appointment: completedAppointment,
        duration: completedAppointment.session.actualDuration,
        followUpRequired,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Helper Functions

const checkCounselorAvailability = async (counselorId, date) => {
  // Simplified availability check
  // In a real system, this would check the counselor's schedule and working hours
  const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Assume counselors are available Monday-Friday
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return false; // No weekends
  }

  // Check if counselor has any existing appointments on this date
  const existingAppointments = await Appointment.find({
    counselor: counselorId,
    appointmentDate: {
      $gte: new Date(date.setHours(0, 0, 0, 0)),
      $lt: new Date(date.setHours(23, 59, 59, 999)),
    },
    status: { $in: ['scheduled', 'confirmed', 'in-progress'] },
  });

  // If less than 8 appointments, assume availability
  return existingAppointments.length < 8;
};

const generateAvailableSlots = (availability, existingAppointments, startDate, endDate, duration) => {
  const slots = [];
  
  // Default working hours if no availability specified
  const defaultHours = {
    monday: [{ start: '09:00', end: '17:00' }],
    tuesday: [{ start: '09:00', end: '17:00' }],
    wednesday: [{ start: '09:00', end: '17:00' }],
    thursday: [{ start: '09:00', end: '17:00' }],
    friday: [{ start: '09:00', end: '17:00' }],
    saturday: [],
    sunday: [],
  };

  const workingHours = availability || defaultHours;
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dayName = dayNames[currentDate.getDay()];
    const daySchedule = workingHours[dayName] || [];

    for (const timeSlot of daySchedule) {
      const [startHour, startMinute] = timeSlot.start.split(':').map(Number);
      const [endHour, endMinute] = timeSlot.end.split(':').map(Number);

      const slotStart = new Date(currentDate);
      slotStart.setHours(startHour, startMinute, 0, 0);

      const slotEnd = new Date(currentDate);
      slotEnd.setHours(endHour, endMinute, 0, 0);

      // Generate slots within the time range
      while (slotStart < slotEnd) {
        const slotEndTime = new Date(slotStart.getTime() + duration * 60 * 1000);
        
        if (slotEndTime <= slotEnd) {
          // Check if slot conflicts with existing appointments
          const hasConflict = existingAppointments.some(apt => {
            const aptStart = new Date(apt.appointmentDate);
            const aptEnd = new Date(aptStart.getTime() + apt.duration * 60 * 1000);
            
            return (slotStart < aptEnd && slotEndTime > aptStart);
          });

          if (!hasConflict && slotStart > new Date()) {
            slots.push({
              start: new Date(slotStart),
              end: new Date(slotEndTime),
              duration: duration,
              available: true,
            });
          }
        }

        // Move to next slot (assuming 30-minute intervals)
        slotStart.setMinutes(slotStart.getMinutes() + 30);
      }
    }

    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return slots;
};

module.exports = {
  getMyAppointments,
  getAppointmentById,
  bookAppointment,
  updateAppointment,
  cancelAppointment,
  getAvailableCounselors,
  getCounselorAvailability,
  startAppointmentSession,
  completeAppointmentSession,
};