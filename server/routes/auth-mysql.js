const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { dbAsync } = require('../config/database-existing');
const {
  validateRegistration,
  validateEmail,
  validatePassword,
  generateUniqueMedicalId
} = require('../middleware/validation');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    console.log('=== Registration Request Received ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    // Log the request details
    console.log('Registration details:', {
      timestamp: new Date().toISOString(),
      ip: req.ip,
      userAgent: req.headers['user-agent']
    });
    
    const {
      firstName,
      middleName,
      lastName,
      fullName,
      email,
      password,
      role,
      phone,
      gender,
      // Patient specific fields
      age,
      bloodType,
      weight,
      height,
      // Doctor specific fields
      medicalId,
      specialization,
      certifications,
      // Nurse specific fields
      department,
      shift,
      yearsExperience,
      chronicDiseases
    } = req.body;

    console.log('Extracted data:', {
      firstName,
      middleName,
      lastName,
      fullName,
      email,
      role,
      phone,
      gender,
      age,
      bloodType,
      weight,
      height,
      medicalId,
      specialization,
      certifications,
      department,
      shift,
      yearsExperience,
      chronicDiseases
    });

    // Comprehensive validation
    const validation = validateRegistration({
      fullName,
      email,
      password,
      role,
      phone,
      gender,
      age,
      bloodType,
      weight,
      height,
      chronicDiseases,
      medicalId,
      specialization,
      department,
      shift,
      yearsExperience
    });

    if (!validation.isValid) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        errorAr: 'فشل التحقق',
        details: validation.errors,
        detailsAr: validation.errorsAr
      });
    }

    // Check if email already exists
    const existingUser = await dbAsync.get(
      'SELECT user_id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser) {
      return res.status(400).json({ 
        error: 'Email already registered',
        errorAr: 'البريد الإلكتروني مسجل بالفعل'
      });
    }

    // Check if medical ID already exists (for doctors and nurses)
    // Temporarily disabled to fix profile_id issue
    /*
    if ((role === 'doctor' || role === 'nurse') && medicalId) {
      const tableName = role === 'doctor' ? 'doctor_profiles' : 'nurse_profiles';
      const idColumn = role === 'doctor' ? 'doctor_id' : 'nurse_id';
      const existingMedicalId = await dbAsync.get(
        `SELECT ${idColumn} FROM ${tableName} WHERE medical_id = ?`,
        [medicalId]
      );

      if (existingMedicalId) {
        return res.status(400).json({ 
          error: `Medical ID ${medicalId} is already registered for another ${role}`,
          errorAr: `المعرف الطبي ${medicalId} مسجل بالفعل لطبيب/ممرض آخر`
        });
      }
    }
    */

    // Generate unique medical ID if not provided for doctors and nurses
    let finalMedicalId = medicalId;
    if ((role === 'doctor' || role === 'nurse') && !medicalId) {
      finalMedicalId = generateUniqueMedicalId(role);
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Use transaction to insert user and profile
    const queries = [];

    // Insert user
    queries.push({
      sql: 'INSERT INTO users (full_name, email, password_hash, role, phone_number) VALUES (?, ?, ?, ?, ?)',
      params: [fullName, email, passwordHash, role, phone || '']
    });

    // Execute transaction
    const results = await dbAsync.transaction(queries);
    const userId = results[0].id;

    // Create role-specific profile
    if (role === 'patient') {
      // Calculate birth date from age (approximate)
      const birthYear = new Date().getFullYear() - parseInt(age);
      const birthDate = `${birthYear}-01-01`; // Approximate birth date

      // Check if patient profile exists
      const existingProfile = await dbAsync.get(
        'SELECT profile_id FROM patient_profiles WHERE user_id = ?',
        [userId]
      );
      
      if (existingProfile) {
        await dbAsync.run(
          `UPDATE patient_profiles 
     SET birth_date = ?, gender = ?, blood_type = ?, chronic_diseases = ?, updated_at = CURRENT_TIMESTAMP, age = ?, weight = ?, height = ?
     WHERE user_id = ?`,
          [
            birthDate,
            gender || 'Not specified',
            bloodType || 'Unknown',
            chronicDiseases || 'None',
            age || 0,
            weight || 0,
            height || 0,
            userId
          ]
        );
      } else {
        await dbAsync.run(
          `INSERT INTO patient_profiles (user_id, birth_date, gender, blood_type, chronic_diseases, age, weight, height, updated_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
          [
            userId,
            birthDate,
            gender || 'Not specified',
            bloodType || 'Unknown',
            chronicDiseases || 'None',
            age || 0,
            weight || 0,
            height || 0
          ]
        );
      }
    } else if (role === 'doctor') {
      // Create doctor profile
      try {
        console.log('Creating doctor profile for user:', userId);
        console.log('Doctor data:', { finalMedicalId, specialization, certifications });
        
        // Check if doctor profile exists
        const existingProfile = await dbAsync.get(
          'SELECT doctor_id FROM doctor_profiles WHERE user_id = ?',
          [userId]
        );
        
        console.log('Existing doctor profile:', existingProfile);
        
        if (existingProfile) {
          console.log('Updating existing doctor profile');
          await dbAsync.run(
            `UPDATE doctor_profiles 
     SET medical_id = ?, specialization = ?, certifications = ?, gender = ?
     WHERE user_id = ?`,
            [finalMedicalId || '', specialization || '', certifications || '', gender || 'Not specified', userId]
          );
        } else {
          console.log('Inserting new doctor profile');
          await dbAsync.run(
            `INSERT INTO doctor_profiles (user_id, medical_id, specialization, certifications, gender) 
     VALUES (?, ?, ?, ?, ?)`,
            [userId, finalMedicalId || '', specialization || '', certifications || '', gender || 'Not specified']
          );
        }
        console.log(`Doctor registered: ${fullName}, License: ${finalMedicalId}, Specialization: ${specialization}`);
      } catch (error) {
        console.error('Error creating doctor profile:', error);
        // If doctor_profiles table doesn't exist, just log the info
        console.log(`Doctor registered: ${fullName}, License: ${finalMedicalId}, Specialization: ${specialization}`);
        console.log('Note: doctor_profiles table not found, profile info not stored');
      }
    } else if (role === 'nurse') {
      // Create nurse profile with new schema
      try {
        console.log('Creating nurse profile for user:', userId);
        console.log('Nurse data:', { finalMedicalId, specialization, department, certifications, shift, yearsExperience });
        
        // Check if nurse profile exists
        const existingProfile = await dbAsync.get(
          'SELECT nurse_id FROM nurse_profiles WHERE user_id = ?',
          [userId]
        );
        
        console.log('Existing nurse profile:', existingProfile);
        
        if (existingProfile) {
          console.log('Updating existing nurse profile');
          await dbAsync.run(
            `UPDATE nurse_profiles 
     SET medical_id = ?, specialization = ?, department = ?, certifications = ?, shift = ?, years_experience = ?, gender = ?
     WHERE user_id = ?`,
            [finalMedicalId || '', specialization || '', department || '', certifications || '', shift || '', parseInt(yearsExperience) || 0, gender || 'Not specified', userId]
          );
        } else {
          console.log('Inserting new nurse profile');
          await dbAsync.run(
            `INSERT INTO nurse_profiles (user_id, medical_id, specialization, department, certifications, shift, years_experience, gender, created_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            [userId, finalMedicalId || '', specialization || '', department || '', certifications || '', shift || '', parseInt(yearsExperience) || 0, gender || 'Not specified']
          );
        }
        console.log(`Nurse registered: ${fullName}, License: ${finalMedicalId}, Specialization: ${specialization}, Department: ${department}, Shift: ${shift}, Years: ${yearsExperience}`);
      } catch (error) {
        console.error('Error creating nurse profile:', error);
        console.error('SQL Error:', error.sql);
        console.error('SQL Parameters:', error.parameters);
        console.error('Error Code:', error.code);
        console.error('Error Message:', error.message);
        // If nurse_profiles table doesn't exist, just log the info
        console.log(`Nurse registered: ${fullName}, License: ${finalMedicalId}, Specialization: ${specialization}, Department: ${department}, Shift: ${shift}, Years: ${yearsExperience}`);
        console.log('Note: nurse_profiles table not found, profile info not stored');
        // Don't throw error - allow registration to continue even if profile creation fails
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId, email, role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      messageAr: 'تم تسجيل المستخدم بنجاح',
      token,
      user: {
        userId,
        fullName,
        email,
        role,
        phone
      }
    });
  } catch (error) {
    console.error('=== Server Registration Error ===');
    console.error('Error details:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Error code:', error.code);
    console.error('Error errno:', error.errno);
    console.error('Error sql:', error.sql);
    
    res.status(500).json({ 
      error: 'Registration failed',
      errorAr: 'فشل التسجيل',
      details: error.message,
      stack: error.stack
    });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email format
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      return res.status(400).json({ 
        error: emailValidation.error,
        errorAr: emailValidation.errorAr
      });
    }

    // Validate password presence
    if (!password) {
      return res.status(400).json({ 
        error: 'Password is required',
        errorAr: 'كلمة المرور مطلوبة'
      });
    }

    // Find user by email
    const user = await dbAsync.get(
      'SELECT user_id, full_name, email, password_hash, role FROM users WHERE email = ?',
      [email]
    );

    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        errorAr: 'بيانات الدخول غير صحيحة'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        errorAr: 'بيانات الدخول غير صحيحة'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.user_id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      messageAr: 'تم تسجيل الدخول بنجاح',
      token,
      user: {
        userId: user.user_id,
        fullName: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Login failed',
      errorAr: 'فشل تسجيل الدخول'
    });
  }
});

// Get current user profile (simplified - no auth middleware for now)
router.get('/profile', async (req, res) => {
  try {
    // For demo purposes, return a mock profile
    res.json({
      userId: 1,
      fullName: 'Demo User',
      email: 'demo@example.com',
      role: 'patient'
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Get all users organized by role
router.get('/users', async (req, res) => {
  try {
    const users = await dbAsync.query(
      'SELECT user_id, full_name, email, role FROM users ORDER BY role, full_name'
    );

    // Organize users by role
    const usersByRole = {
      patients: users.filter(user => user.role === 'patient').map(user => ({
        id: user.user_id,
        name: user.full_name,
        email: user.email
      })),
      nurses: users.filter(user => user.role === 'nurse').map(user => ({
        id: user.user_id,
        name: user.full_name,
        email: user.email
      })),
      doctors: users.filter(user => user.role === 'doctor').map(user => ({
        id: user.user_id,
        name: user.full_name,
        email: user.email
      }))
    };

    res.json(usersByRole);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Check if email is already registered
router.get('/check-email', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ 
        error: 'Email is required',
        errorAr: 'البريد الإلكتروني مطلوب'
      });
    }

    const existingUser = await dbAsync.get(
      'SELECT user_id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser) {
      return res.status(200).json({ 
        exists: true,
        error: 'Email already registered',
        errorAr: 'البريد الإلكتروني مسجل بالفعل'
      });
    }

    res.status(200).json({ exists: false });
  } catch (error) {
    console.error('Check email error:', error);
    res.status(500).json({ 
      error: 'Failed to check email',
      errorAr: 'فشل التحقق من البريد الإلكتروني'
    });
  }
});

module.exports = router;
