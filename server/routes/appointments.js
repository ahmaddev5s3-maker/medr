const express = require('express');
const router = express.Router();
const { pool } = require('../config/database-existing');

// Create a new appointment
router.post('/', async (req, res) => {
  try {
    const { patientId, patientName, doctorId, doctorName, requestedDate, description, status } = req.body;
    
    const query = `
      INSERT INTO appointments (patient_id, patient_name, doctor_id, doctor_name, requested_date, description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await pool.execute(query, [
      patientId, patientName, doctorId, doctorName, requestedDate, description, status || 'pending'
    ]);
    
    res.status(201).json({ 
      message: 'Appointment created successfully',
      appointmentId: result.insertId 
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

// Get appointments for a specific doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;

    const query = `
      SELECT a.*, dp.specialization
      FROM appointments a
      LEFT JOIN doctor_profiles dp ON a.doctor_id = dp.user_id
      WHERE a.doctor_id = ?
      ORDER BY a.created_at DESC
    `;

    const [appointments] = await pool.execute(query, [doctorId]);

    // Transform database column names to frontend format
    const formattedAppointments = appointments.map(apt => ({
      id: apt.id,
      patientId: apt.patient_id,
      patientName: apt.patient_name,
      doctorId: apt.doctor_id,
      doctorName: apt.doctor_name,
      doctorSpecialization: apt.specialization || 'غير محدد',
      requestedDate: apt.requested_date,
      description: apt.description,
      status: apt.status,
      confirmedTime: apt.confirmed_time,
      confirmedDate: apt.confirmed_date,
      createdAt: apt.created_at,
      updatedAt: apt.updated_at
    }));

    res.json(formattedAppointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Get appointments for a specific patient
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;

    const query = `
      SELECT a.*, dp.specialization
      FROM appointments a
      LEFT JOIN doctor_profiles dp ON a.doctor_id = dp.user_id
      WHERE a.patient_id = ?
      ORDER BY a.created_at DESC
    `;

    const [appointments] = await pool.execute(query, [patientId]);

    // Transform database column names to frontend format
    const formattedAppointments = appointments.map(apt => ({
      id: apt.id,
      patientId: apt.patient_id,
      patientName: apt.patient_name,
      doctorId: apt.doctor_id,
      doctorName: apt.doctor_name,
      doctorSpecialization: apt.specialization || 'غير محدد',
      requestedDate: apt.requested_date,
      description: apt.description,
      status: apt.status,
      confirmedTime: apt.confirmed_time,
      confirmedDate: apt.confirmed_date,
      createdAt: apt.created_at,
      updatedAt: apt.updated_at
    }));

    res.json(formattedAppointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Accept appointment and set confirmed time
router.put('/:appointmentId/accept', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { confirmedTime, confirmedDate } = req.body;
    
    console.log('Accepting appointment:', { appointmentId, confirmedTime, confirmedDate });
    
    if (!appointmentId) {
      return res.status(400).json({ error: 'Appointment ID is required' });
    }
    
    if (!confirmedTime) {
      return res.status(400).json({ error: 'Confirmed time is required' });
    }
    
    // First check if appointment exists
    const [existing] = await pool.execute('SELECT * FROM appointments WHERE id = ?', [appointmentId]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    
    // Convert undefined to null for MySQL
    const safeConfirmedDate = confirmedDate || null;
    
    const query = `
      UPDATE appointments 
      SET status = 'confirmed', confirmed_time = ?, confirmed_date = ?
      WHERE id = ?
    `;
    
    const [result] = await pool.execute(query, [confirmedTime, safeConfirmedDate, appointmentId]);
    console.log('Update result:', result);
    
    res.json({ message: 'Appointment accepted successfully' });
  } catch (error) {
    console.error('Error accepting appointment:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Failed to accept appointment', details: error.message });
  }
});

// Reject appointment
router.put('/:appointmentId/reject', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    
    const query = `
      UPDATE appointments 
      SET status = 'rejected'
      WHERE id = ?
    `;
    
    await pool.execute(query, [appointmentId]);
    
    res.json({ message: 'Appointment rejected successfully' });
  } catch (error) {
    console.error('Error rejecting appointment:', error);
    res.status(500).json({ error: 'Failed to reject appointment' });
  }
});

// Cancel appointment (by patient)
router.put('/:appointmentId/cancel', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    
    const query = `
      UPDATE appointments 
      SET status = 'canceled'
      WHERE id = ?
    `;
    
    await pool.execute(query, [appointmentId]);
    
    res.json({ message: 'Appointment canceled successfully' });
  } catch (error) {
    console.error('Error canceling appointment:', error);
    res.status(500).json({ error: 'Failed to cancel appointment' });
  }
});

module.exports = router;
