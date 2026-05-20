import { useState, useEffect } from 'react';
import { createStudent, updateStudent } from '../api';

const COURSES = [
  'Computer Science', 'Information Technology', 'Software Engineering',
  'Data Science', 'Cybersecurity', 'Electrical Engineering',
  'Mechanical Engineering', 'Business Administration', 'Economics', 'Mathematics'
];

const GRADES = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'];

const EMPTY_FORM = {
  name: '', email: '', phone: '', course: '',
  grade: '', enrollment_date: '', status: 'Active'
};

export default function StudentForm({ student, onSuccess, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const isEdit = !!student;

  useEffect(() => {
    if (student) {
      setForm({
        name: student.name || '',
        email: student.email || '',
        phone: student.phone || '',
        course: student.course || '',
        grade: student.grade || '',
        enrollment_date: student.enrollment_date
          ? student.enrollment_date.split('T')[0]
          : '',
        status: student.status || 'Active',
      });
    } else {
      setForm({ ...EMPTY_FORM, enrollment_date: new Date().toISOString().split('T')[0] });
    }
    setErrors({});
  }, [student]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    else if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.course) errs.course = 'Course is required';
    if (form.phone && !/^[\d\s\-+().]{7,20}$/.test(form.phone)) errs.phone = 'Invalid phone number';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      let result;
      const payload = { ...form };
      if (!payload.enrollment_date) delete payload.enrollment_date;

      if (isEdit) {
        result = await updateStudent(student.id, payload);
      } else {
        result = await createStudent(payload);
      }
      onSuccess(result.data, isEdit ? 'update' : 'create');
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate id="student-form">
      <div className="modal-header">
        <h2 className="modal-title">
          <span className="modal-title-icon">{isEdit ? '✏️' : '➕'}</span>
          {isEdit ? 'Edit Student' : 'Add New Student'}
        </h2>
        <button type="button" className="modal-close" onClick={onCancel} aria-label="Close">✕</button>
      </div>

      <div className="modal-body">
        {errors.submit && (
          <div className="connection-banner error" style={{ marginBottom: '16px' }}>
            ❌ {errors.submit}
          </div>
        )}

        <div className="form-grid">
          {/* Full Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name <span>*</span></label>
            <input
              id="name"
              name="name"
              type="text"
              className={`form-input ${errors.name ? 'error' : ''}`}
              placeholder="e.g. John Doe"
              value={form.name}
              onChange={handleChange}
              autoFocus
            />
            {errors.name && <span className="form-error">⚠ {errors.name}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address <span>*</span></label>
            <input
              id="email"
              name="email"
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="e.g. john@example.com"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && <span className="form-error">⚠ {errors.email}</span>}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label className="form-label" htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              className={`form-input ${errors.phone ? 'error' : ''}`}
              placeholder="e.g. +1 (555) 000-0000"
              value={form.phone}
              onChange={handleChange}
            />
            {errors.phone && <span className="form-error">⚠ {errors.phone}</span>}
          </div>

          {/* Course */}
          <div className="form-group">
            <label className="form-label" htmlFor="course">Course <span>*</span></label>
            <select
              id="course"
              name="course"
              className={`form-select ${errors.course ? 'error' : ''}`}
              value={form.course}
              onChange={handleChange}
            >
              <option value="">Select a course</option>
              {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.course && <span className="form-error">⚠ {errors.course}</span>}
          </div>

          {/* Grade */}
          <div className="form-group">
            <label className="form-label" htmlFor="grade">Grade</label>
            <select
              id="grade"
              name="grade"
              className="form-select"
              value={form.grade}
              onChange={handleChange}
            >
              <option value="">Select grade</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          {/* Enrollment Date */}
          <div className="form-group">
            <label className="form-label" htmlFor="enrollment_date">Enrollment Date</label>
            <input
              id="enrollment_date"
              name="enrollment_date"
              type="date"
              className="form-input"
              value={form.enrollment_date}
              onChange={handleChange}
              style={{ colorScheme: 'dark' }}
            />
          </div>

          {/* Status */}
          <div className="form-group full">
            <label className="form-label" htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              className="form-select"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving...</>
          ) : (
            <>{isEdit ? '💾 Update Student' : '✨ Add Student'}</>
          )}
        </button>
      </div>
    </form>
  );
}
