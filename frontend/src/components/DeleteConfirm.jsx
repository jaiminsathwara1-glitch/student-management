export default function DeleteConfirm({ student, onConfirm, onCancel, loading }) {
  return (
    <>
      <div className="modal-header">
        <h2 className="modal-title">
          <span className="modal-title-icon">🗑️</span>
          Delete Student
        </h2>
        <button className="modal-close" onClick={onCancel} aria-label="Close">✕</button>
      </div>

      <div className="modal-body">
        <div className="confirm-dialog">
          <div className="confirm-icon">⚠️</div>
          <h3 className="confirm-title">Are you sure?</h3>
          <p className="confirm-desc">
            You're about to permanently delete{' '}
            <span className="confirm-name">"{student?.name}"</span>
            {' '}from the system.
            <br />
            <br />
            This action <strong>cannot be undone</strong>.
          </p>
        </div>
      </div>

      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button
          className="btn btn-danger"
          onClick={onConfirm}
          disabled={loading}
          id="confirm-delete-btn"
        >
          {loading ? (
            <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Deleting...</>
          ) : (
            '🗑️ Yes, Delete'
          )}
        </button>
      </div>
    </>
  );
}
