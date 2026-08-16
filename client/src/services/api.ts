import axios from 'axios';

// API base URL
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface User {
  userId: number;
  fullName: string;
  email: string;
  role: 'patient' | 'doctor' | 'admin' | 'nurse';
  phone?: string;
}

export interface RegisterData {
  firstName: string;
  middleName: string;
  lastName: string;
  fullName: string;
  email: string;
  password: string;
  role: 'patient' | 'doctor' | 'admin' | 'nurse';
  phone: string;
  // Patient specific fields
  age?: string;
  gender?: string;
  bloodType?: string;
  weight?: string;
  height?: string;
  // Doctor specific fields
  medicalId?: string;
  specialization?: string;
  certifications?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// Auth API
export const authAPI = {
  // Register new user
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  // Login user
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  // Get current user profile
  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Get all users organized by role
  getAllUsers: async (): Promise<{
    patients: Array<{ id: number; name: string; email: string }>;
    nurses: Array<{ id: number; name: string; email: string }>;
    doctors: Array<{ id: number; name: string; email: string }>;
  }> => {
    const response = await api.get('/auth/users');
    return response.data;
  },

  // Check if email is already registered
  checkEmail: async (email: string): Promise<{ exists: boolean; error?: string; errorAr?: string }> => {
    const response = await api.get('/auth/check-email', { params: { email } });
    return response.data;
  },

  // Update password
  updatePassword: async (currentPassword: string, newPassword: string): Promise<{ message: string }> => {
    const response = await api.put('/auth/password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

// Health check
export const healthAPI = {
  check: async (): Promise<{ status: string; message: string }> => {
    const response = await api.get('/health');
    return response.data;
  },
};

// Test APIs (for development)
export const testAPI = {
  getUsers: async (): Promise<User[]> => {
    const response = await api.get('/test/users');
    return response.data;
  },

  getPatients: async (): Promise<User[]> => {
    const response = await api.get('/test/patients');
    return response.data;
  },
};

// Patient API
export const patientAPI = {
  // Get patient profile
  getProfile: async (patientId: number): Promise<any> => {
    console.log('API: Calling getProfile with patientId:', patientId);
    try {
      const response = await api.get(`/patient/${patientId}/profile`);
      console.log('API: getProfile response:', response);
      console.log('API: getProfile response data:', response.data);
      return response.data;
    } catch (error) {
      console.error('API: getProfile error:', error);
      throw error;
    }
  },


  // Update patient profile
  updateProfile: async (patientId: number, data: any): Promise<{ message: string }> => {
    const response = await api.put(`/patient/${patientId}/profile`, data);
    return response.data;
  },

  // Get lab tests
  getLabTests: async (patientId: number): Promise<any[]> => {
    const response = await api.get(`/patient/${patientId}/lab-tests`);
    return response.data;
  },

  // Add lab test
  addLabTest: async (patientId: number, data: {
    testName: string;
    testValue: string;
    unit: string;
  }): Promise<{ message: string; testId: number }> => {
    const response = await api.post(`/patient/${patientId}/lab-tests`, data);
    return response.data;
  },

  // Get medical notes
  getNotes: async (patientId: number): Promise<any[]> => {
    const response = await api.get(`/patient/${patientId}/notes`);
    return response.data;
  },

  // Add medical note
  addNote: async (patientId: number, data: {
    content: string;
    diagnosis?: string;
    prescription?: string;
  }): Promise<{ message: string; noteId: number }> => {
    const response = await api.post(`/patient/${patientId}/notes`, data);
    return response.data;
  },

  // Get medical integrations
  getIntegrations: async (patientId: number): Promise<any[]> => {
    const response = await api.get(`/patient/${patientId}/integrations`);
    return response.data;
  },

  // Get medical reports
  getReports: async (patientId: number): Promise<any[]> => {
    const response = await api.get(`/patient/${patientId}/reports`);
    return response.data;
  },

  // Add medical report
  addReport: async (patientId: number, data: {
    title: string;
    content: string;
    recommendations: string;
  }): Promise<{ message: string; reportId: number }> => {
    const response = await api.post(`/patient/${patientId}/reports`, data);
    return response.data;
  },

  // Get vital signs
  getVitals: async (patientId: number): Promise<any[]> => {
    const response = await api.get(`/patient/${patientId}/vitals`);
    return response.data;
  },
};

// Doctor API
export const doctorAPI = {
  // Get doctor profile
  getProfile: async (doctorId: number): Promise<any> => {
    console.log('API: Calling doctor getProfile with doctorId:', doctorId);
    try {
      const response = await api.get(`/doctor/${doctorId}/profile`);
      console.log('API: doctor getProfile response:', response);
      return response.data;
    } catch (error) {
      console.error('API: doctor getProfile error:', error);
      throw error;
    }
  },

  // Update doctor profile
  updateProfile: async (doctorId: number, data: any): Promise<{ message: string }> => {
    const response = await api.put(`/doctor/${doctorId}/profile`, data);
    return response.data;
  },

  // Get medical notes
  getMedicalNotes: async (doctorId: number): Promise<any[]> => {
    const response = await api.get(`/doctor/${doctorId}/notes`);
    return response.data;
  },

  // Add medical note
  addMedicalNote: async (doctorId: number, data: {
    content: string;
    patientId: number;
    diagnosis?: string;
    prescription?: string;
  }): Promise<{ message: string; noteId: number }> => {
    const response = await api.post(`/doctor/${doctorId}/notes`, data);
    return response.data;
  },

  // Get medical reports
  getMedicalReports: async (doctorId: number): Promise<any[]> => {
    const response = await api.get(`/doctor/${doctorId}/reports`);
    return response.data;
  },

  // Add medical report
  addMedicalReport: async (doctorId: number, data: {
    title: string;
    content: string;
    recommendations: string;
  }): Promise<{ message: string; reportId: number }> => {
    const response = await api.post(`/doctor/${doctorId}/reports`, data);
    return response.data;
  },

  // Get patient assignments
  getPatientAssignments: async (doctorId: number): Promise<any[]> => {
    const response = await api.get(`/doctor/${doctorId}/patients`);
    return response.data;
  },

  // Assign patient
  assignPatient: async (doctorId: number, data: {
    patientId: number;
    status: string;
  }): Promise<{ message: string; assignmentId: number }> => {
    const response = await api.post(`/doctor/${doctorId}/patients`, data);
    return response.data;
  },

  // Get medical integrations
  getMedicalIntegrations: async (doctorId: number): Promise<any[]> => {
    const response = await api.get(`/doctor/${doctorId}/integrations`);
    return response.data;
  },

  // Add medical integration
  addMedicalIntegration: async (doctorId: number, data: {
    title: string;
    description: string;
    patientId: number;
    patientName?: string;
    status: string;
  }): Promise<{ message: string; id: number }> => {
    const response = await api.post(`/doctor/${doctorId}/integrations`, data);
    return response.data;
  },

  // Get users by specialty
  getUsersBySpecialty: async (specialization: string): Promise<any> => {
    const response = await api.get(`/doctor/specialty/${encodeURIComponent(specialization)}/users`);
    return response.data;
  },

  // Get all specializations
  getSpecializations: async (): Promise<string[]> => {
    const response = await api.get('/doctor/specializations');
    return response.data;
  },

  // Get diseases for a specific specialization
  getDiseasesForSpecialization: async (specialization: string): Promise<{ value: string; label: string }[]> => {
    const response = await api.get(`/doctor/specialization/${encodeURIComponent(specialization)}/diseases`);
    return response.data;
  },

  // Update diseases for a specific specialization
  updateDiseasesForSpecialization: async (specialization: string, diseases: { value: string; label: string }[]): Promise<any> => {
    const response = await api.put(`/doctor/specialization/${encodeURIComponent(specialization)}/diseases`, { diseases });
    return response.data;
  },

  // Get recommended doctors for a specific patient disease
  getRecommendedDoctors: async (patientDisease: string): Promise<{
    recommended: Array<{ id: number; name: string; email: string; phone_number: string; specialization: string }>;
    other: Array<{ id: number; name: string; email: string; phone_number: string; specialization: string }>;
  }> => {
    const response = await api.get(`/doctor/recommended/${encodeURIComponent(patientDisease)}`);
    return response.data;
  },
};

// Nurse API
export const nurseAPI = {
  // Get nurse profile
  getProfile: async (nurseId: number): Promise<any> => {
    const response = await api.get(`/nurse/${nurseId}/profile`);
    return response.data;
  },

  // Update nurse profile
  updateProfile: async (nurseId: number, data: any): Promise<{ message: string }> => {
    const response = await api.put(`/nurse/${nurseId}/profile`, data);
    return response.data;
  },

  // Get medical notes for nurse
  getMedicalNotes: async (nurseId: number): Promise<any[]> => {
    const response = await api.get(`/nurse/${nurseId}/notes`);
    return response.data;
  },

  // Add medical note for nurse
  addMedicalNote: async (nurseId: number, data: {
    content: string;
    patientId: number;
    diagnosis?: string;
    prescription?: string;
  }): Promise<{ message: string; noteId: number }> => {
    const response = await api.post(`/nurse/${nurseId}/notes`, data);
    return response.data;
  },

  // Add lab result
  addLabResult: async (nurseId: number, data: {
    patientId: number;
    testName: string;
    testValue: string;
    unit: string;
    testDate?: string;
  }): Promise<{ message: string }> => {
    const response = await api.post(`/nurse/${nurseId}/lab-results`, data);
    return response.data;
  },

  // Update lab result
  updateLabResult: async (nurseId: number, resultId: number, data: {
    testName: string;
    testValue: string;
    unit: string;
    testDate?: string;
  }): Promise<{ message: string }> => {
    const response = await api.put(`/nurse/${nurseId}/lab-results/${resultId}`, data);
    return response.data;
  },

  // Delete lab result
  deleteLabResult: async (nurseId: number, resultId: number): Promise<{ message: string }> => {
    const response = await api.delete(`/nurse/${nurseId}/lab-results/${resultId}`);
    return response.data;
  },

  // Add vital signs
  addVitalSigns: async (nurseId: number, data: {
    patientId: number;
    temperature?: string;
    bloodPressure: string;
    heartRate?: string;
    respiratoryRate?: string;
    oxygenSaturation?: string;
    weight?: string;
    height?: string;
    recordedAt?: string;
  }): Promise<{ message: string; vitalId: number }> => {
    const response = await api.post(`/nurse/${nurseId}/vitalsigns`, data);
    return response.data;
  },

  // Update vital signs
  updateVitalSigns: async (nurseId: number, vitalId: number, data: {
    temperature?: string;
    bloodPressure: string;
    heartRate?: string;
    respiratoryRate?: string;
    oxygenSaturation?: string;
    weight?: string;
    height?: string;
    recordedAt?: string;
  }): Promise<{ message: string }> => {
    const response = await api.put(`/nurse/${nurseId}/vitalsigns/${vitalId}`, data);
    return response.data;
  },
};

// Appointments API
export const appointmentsAPI = {
  // Create a new appointment
  createAppointment: async (data: {
    patientId: number;
    patientName: string;
    doctorId: number;
    doctorName: string;
    requestedDate: string;
    description: string;
    status?: string;
  }): Promise<{ message: string; appointmentId: number }> => {
    const response = await api.post('/appointments', data);
    return response.data;
  },

  // Get appointments for a specific doctor
  getDoctorAppointments: async (doctorId: number): Promise<any[]> => {
    const response = await api.get(`/appointments/doctor/${doctorId}`);
    return response.data;
  },

  // Get appointments for a specific patient
  getPatientAppointments: async (patientId: number): Promise<any[]> => {
    const response = await api.get(`/appointments/patient/${patientId}`);
    return response.data;
  },

  // Accept appointment and set confirmed time
  acceptAppointment: async (appointmentId: number, confirmedTime: string, confirmedDate: string): Promise<{ message: string }> => {
    const response = await api.put(`/appointments/${appointmentId}/accept`, { confirmedTime, confirmedDate });
    return response.data;
  },

  // Reject appointment
  rejectAppointment: async (appointmentId: number): Promise<{ message: string }> => {
    const response = await api.put(`/appointments/${appointmentId}/reject`);
    return response.data;
  },

  // Cancel appointment (by patient)
  cancelAppointment: async (appointmentId: number): Promise<{ message: string }> => {
    const response = await api.put(`/appointments/${appointmentId}/cancel`);
    return response.data;
  },
};

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
