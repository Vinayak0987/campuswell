const express = require('express');
const {
  getMyAppointments,
  getAppointmentById,
  bookAppointment,
  updateAppointment,
  cancelAppointment,
  getAvailableCounselors,
  getCounselorAvailability,
  startAppointmentSession,
  completeAppointmentSession,
} = require('../controllers/appointmentController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     AppointmentBooking:
 *       type: object
 *       required:
 *         - counselor
 *         - appointmentDate
 *         - reason
 *       properties:
 *         counselor:
 *           type: string
 *           description: Counselor ID
 *         appointmentDate:
 *           type: string
 *           format: date-time
 *           description: Preferred appointment date and time
 *         duration:
 *           type: number
 *           default: 60
 *           minimum: 15
 *           maximum: 120
 *           description: Duration in minutes
 *         type:
 *           type: string
 *           enum: [initial-consultation, follow-up, crisis-support, group-session, assessment]
 *           default: initial-consultation
 *         format:
 *           type: string
 *           enum: [in-person, video-call, phone-call]
 *           default: in-person
 *         reason:
 *           type: object
 *           required:
 *             - primary
 *           properties:
 *             primary:
 *               type: string
 *               enum: [anxiety, depression, stress-management, academic-concerns, relationship-issues, family-problems, grief-loss, trauma, eating-concerns, substance-use, identity-sexuality, crisis-support, general-wellness, other]
 *             description:
 *               type: string
 *               maxLength: 500
 *             urgency:
 *               type: string
 *               enum: [low, medium, high, urgent]
 *               default: medium
 *         preparation:
 *           type: object
 *           properties:
 *             studentNotes:
 *               type: string
 *               maxLength: 1000
 *             goals:
 *               type: array
 *               items:
 *                 type: string
 *             questionsToDiscuss:
 *               type: array
 *               items:
 *                 type: string
 *         location:
 *           type: object
 *           properties:
 *             building:
 *               type: string
 *             room:
 *               type: string
 *             campus:
 *               type: string
 */

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     summary: Get appointments for current user
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [scheduled, confirmed, in-progress, completed, cancelled, no-show, rescheduled]
 *         description: Filter by appointment status
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of appointments to return
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of appointments to skip
 *       - in: query
 *         name: upcoming
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Show only upcoming appointments
 *       - in: query
 *         name: past
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Show only past appointments
 *     responses:
 *       200:
 *         description: Appointments retrieved successfully
 *       403:
 *         description: Invalid user role
 */
router.get('/', protect, getMyAppointments);

/**
 * @swagger
 * /api/appointments/counselors:
 *   get:
 *     summary: Get available counselors
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: specialization
 *         schema:
 *           type: string
 *         description: Filter by counselor specialization
 *       - in: query
 *         name: availableOn
 *         schema:
 *           type: string
 *           format: date
 *         description: Check availability on specific date
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of counselors to return
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of counselors to skip
 *     responses:
 *       200:
 *         description: Available counselors retrieved successfully
 */
router.get('/counselors', protect, getAvailableCounselors);

/**
 * @swagger
 * /api/appointments/availability/{counselorId}:
 *   get:
 *     summary: Get counselor availability slots
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: counselorId
 *         required: true
 *         schema:
 *           type: string
 *         description: Counselor ID
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for availability check
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for availability check
 *       - in: query
 *         name: duration
 *         schema:
 *           type: integer
 *           default: 60
 *         description: Appointment duration in minutes
 *     responses:
 *       200:
 *         description: Availability retrieved successfully
 *       404:
 *         description: Counselor not found
 */
router.get('/availability/:counselorId', protect, getCounselorAvailability);

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     summary: Book new appointment (students only)
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AppointmentBooking'
 *     responses:
 *       201:
 *         description: Appointment booked successfully
 *       400:
 *         description: Invalid booking data
 *       403:
 *         description: Only students can book appointments
 *       404:
 *         description: Counselor not found
 *       409:
 *         description: Time slot not available or existing appointment conflict
 */
router.post('/', protect, authorize('student'), bookAppointment);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     summary: Get specific appointment details
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     responses:
 *       200:
 *         description: Appointment details retrieved successfully
 *       404:
 *         description: Appointment not found or access denied
 */
router.get('/:id', protect, getAppointmentById);

/**
 * @swagger
 * /api/appointments/{id}:
 *   put:
 *     summary: Update appointment (reschedule, modify details)
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               appointmentDate:
 *                 type: string
 *                 format: date-time
 *                 description: New appointment date (for rescheduling)
 *               duration:
 *                 type: number
 *               format:
 *                 type: string
 *                 enum: [in-person, video-call, phone-call]
 *               location:
 *                 type: object
 *               preparation:
 *                 type: object
 *               status:
 *                 type: string
 *                 description: Status update (counselors only)
 *               rescheduleReason:
 *                 type: string
 *                 description: Reason for rescheduling
 *     responses:
 *       200:
 *         description: Appointment updated successfully
 *       400:
 *         description: Cannot modify completed or cancelled appointments
 *       404:
 *         description: Appointment not found or access denied
 *       409:
 *         description: New time slot not available
 */
router.put('/:id', protect, updateAppointment);

/**
 * @swagger
 * /api/appointments/{id}:
 *   delete:
 *     summary: Cancel appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Reason for cancellation
 *     responses:
 *       200:
 *         description: Appointment cancelled successfully
 *       400:
 *         description: Cannot cancel completed or already cancelled appointments
 *       404:
 *         description: Appointment not found or access denied
 */
router.delete('/:id', protect, cancelAppointment);

/**
 * @swagger
 * /api/appointments/{id}/start:
 *   post:
 *     summary: Start appointment session (counselors only)
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     responses:
 *       200:
 *         description: Appointment session started successfully
 *       400:
 *         description: Appointment can only be started within 30 minutes of scheduled time
 *       403:
 *         description: Only counselors can start sessions
 *       404:
 *         description: Appointment not found or cannot be started
 */
router.post('/:id/start', protect, authorize('counselor'), startAppointmentSession);

/**
 * @swagger
 * /api/appointments/{id}/complete:
 *   post:
 *     summary: Complete appointment session (counselors only)
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sessionNotes:
 *                 type: string
 *                 description: Confidential session notes
 *               outcomes:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [goals-discussed, action-plan-created, referral-made, follow-up-scheduled, crisis-addressed]
 *                 description: Session outcomes
 *               followUpRequired:
 *                 type: boolean
 *                 default: false
 *                 description: Whether follow-up is required
 *               nextAppointmentSuggested:
 *                 type: string
 *                 format: date-time
 *                 description: Suggested date for next appointment
 *               studentAttendance:
 *                 type: string
 *                 enum: [present, late, absent]
 *                 default: present
 *                 description: Student attendance status
 *     responses:
 *       200:
 *         description: Appointment session completed successfully
 *       403:
 *         description: Only counselors can complete sessions
 *       404:
 *         description: Active appointment session not found
 */
router.post('/:id/complete', protect, authorize('counselor'), completeAppointmentSession);

module.exports = router;
