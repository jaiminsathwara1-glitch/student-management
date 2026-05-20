function getInitials(name) {
  if (!name) return '?';
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function StudentTable({ students, loading, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner" />
        <p className="loading-text">Fetching students…</p>
      </div>
    );
  }

  if (!students || students.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🎓</div>
        <h3>No students found</h3>
        <p>Try adjusting your search or add your first student.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Student</th>
            <th>Course</th>
            <th>Grade</th>
            <th>Enrolled</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s, idx) => (
            <tr key={s.id}>
              <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}</td>
              <td>
                <div className="student-cell">
                  <div className="avatar">{getInitials(s.name)}</div>
                  <div>
                    <div className="student-name">{s.name}</div>
                    <div className="student-email">{s.email}</div>
                  </div>
                </div>
              </td>
              <td>
                <span style={{ color: 'var(--accent-secondary)', fontWeight: 500 }}>{s.course}</span>
              </td>
              <td>
                {s.grade
                  ? <span className="badge badge-grade">{s.grade}</span>
                  : <span style={{ color: 'var(--text-muted)' }}>—</span>}
              </td>
              <td style={{ color: 'var(--text-secondary)' }}>{formatDate(s.enrollment_date)}</td>
              <td>
                <span className={`badge ${s.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}>
                  <span>{s.status === 'Active' ? '●' : '○'}</span>
                  {s.status}
                </span>
              </td>
              <td>
                <div className="actions-cell">
                  <button
                    className="btn btn-icon btn-edit"
                    onClick={() => onEdit(s)}
                    title="Edit student"
                    id={`edit-btn-${s.id}`}
                    aria-label={`Edit ${s.name}`}
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-icon btn-delete"
                    onClick={() => onDelete(s)}
                    title="Delete student"
                    id={`delete-btn-${s.id}`}
                    aria-label={`Delete ${s.name}`}
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
