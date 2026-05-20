const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper: handle response
const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
};

// Fetch all students
export const getStudents = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/students${query ? `?${query}` : ''}`);
  return handleResponse(res);
};

// Fetch single student
export const getStudent = async (id) => {
  const res = await fetch(`${API_URL}/students/${id}`);
  return handleResponse(res);
};

// Create student
export const createStudent = async (data) => {
  const res = await fetch(`${API_URL}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

// Update student
export const updateStudent = async (id, data) => {
  const res = await fetch(`${API_URL}/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

// Delete student
export const deleteStudent = async (id) => {
  const res = await fetch(`${API_URL}/students/${id}`, { method: 'DELETE' });
  return handleResponse(res);
};

// Get stats
export const getStats = async () => {
  const res = await fetch(`${API_URL}/stats`);
  return handleResponse(res);
};

// Health check
export const checkHealth = async () => {
  const res = await fetch(`${API_URL}/health`);
  return handleResponse(res);
};
