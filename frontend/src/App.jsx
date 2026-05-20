import { useState, useEffect, useCallback } from 'react';
import { getStudents, deleteStudent, getStats, checkHealth } from './api';
import StudentForm from './components/StudentForm';
import StudentTable from './components/StudentTable';
import StatsPanel from './components/StatsPanel';
import DeleteConfirm from './components/DeleteConfirm';
import { useToast, ToastContainer } from './useToast';

// ── Modal wrapper ──────────────────────────────────────
function Modal({ open, children }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal">{children}</div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────
export default function App() {
  const [students, setStudents]       = useState([]);
  const [stats, setStats]             = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [deleting, setDeleting]       = useState(false);

  // Modals
  const [modal, setModal] = useState(null); // 'form' | 'delete'
  const [editTarget, setEditTarget]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Filters
  const [search, setSearch]   = useState('');
  const [statusF, setStatusF] = useState('');

  // Server connection
  const [serverOk, setServerOk] = useState(null);

  const { toasts, addToast, removeToast } = useToast();

  // ── Fetch students ──────────────────────────────────
  const fetchStudents = useCallback(async (params = {}) => {
    setLoadingList(true);
    try {
      const res = await getStudents(params);
      setStudents(res.data || []);
    } catch (err) {
      addToast('Failed to load students', 'error', err.message);
    } finally {
      setLoadingList(false);
    }
  }, []); // eslint-disable-line

  // ── Fetch stats ─────────────────────────────────────
  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await getStats();
      setStats(res.data);
    } catch {
      setStats(null);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // ── Check server health ─────────────────────────────
  const checkServer = useCallback(async () => {
    try {
      await checkHealth();
      setServerOk(true);
    } catch {
      setServerOk(false);
    }
  }, []);

  useEffect(() => {
    checkServer();
    fetchStudents();
    fetchStats();
  }, []);

  // ── Apply filters with debounce ─────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = {};
      if (search) params.search = search;
      if (statusF) params.status = statusF;
      fetchStudents(params);
    }, 350);
    return () => clearTimeout(timer);
  }, [search, statusF]);

  // ── Handlers ────────────────────────────────────────
  const openAdd = () => { setEditTarget(null); setModal('form'); };
  const openEdit = (student) => { setEditTarget(student); setModal('form'); };
  const openDelete = (student) => { setDeleteTarget(student); setModal('delete'); };
  const closeModal = () => { setModal(null); setEditTarget(null); setDeleteTarget(null); };

  const handleFormSuccess = (data, action) => {
    closeModal();
    fetchStudents({ search, status: statusF });
    fetchStats();
    if (action === 'create') addToast(`${data.name} added successfully!`, 'success', data.email);
    else addToast(`${data.name} updated!`, 'success', 'Changes saved');
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteStudent(deleteTarget.id);
      addToast(`${deleteTarget.name} deleted`, 'info');
      closeModal();
      fetchStudents({ search, status: statusF });
      fetchStats();
    } catch (err) {
      addToast('Delete failed', 'error', err.message);
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => { setSearch(''); setStatusF(''); };

  // ── Render ───────────────────────────────────────────
  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <div className="header-icon">🎓</div>
          <div>
            <div className="header-title">Student Manager</div>
            <div className="header-subtitle">Supabase · PostgreSQL · React</div>
          </div>
        </div>
        <div className="header-actions">
          <button
            id="add-student-btn"
            className="btn btn-primary"
            onClick={openAdd}
          >
            ＋ Add Student
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="container">
        {/* Server status banner */}
        {serverOk === false && (
          <div className="connection-banner error">
            ⚠️ Cannot connect to backend server. Make sure it's running on port 5000.
          </div>
        )}
        {serverOk === true && (
          <div className="connection-banner success">
            ✅ Connected to Supabase database successfully
          </div>
        )}

        {/* Stats */}
        <StatsPanel stats={stats} loading={loadingStats} />

        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              id="search-input"
              type="text"
              className="search-input"
              placeholder="Search by name, email, or course…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            id="status-filter"
            className="filter-select"
            value={statusF}
            onChange={e => setStatusF(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {(search || statusF) && (
            <button className="btn btn-secondary" onClick={clearFilters}>
              ✕ Clear
            </button>
          )}
        </div>

        {/* Student Table */}
        <div className="table-container">
          <div className="table-header">
            <div className="table-title">
              📋 Students
              {!loadingList && (
                <span className="table-count">{students.length}</span>
              )}
            </div>
            <button className="btn btn-secondary" onClick={() => {
              fetchStudents({ search, status: statusF });
              fetchStats();
            }}>
              🔄 Refresh
            </button>
          </div>
          <StudentTable
            students={students}
            loading={loadingList}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </div>
      </main>

      {/* Add / Edit Modal */}
      <Modal open={modal === 'form'}>
        <StudentForm
          student={editTarget}
          onSuccess={handleFormSuccess}
          onCancel={closeModal}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={modal === 'delete'}>
        <DeleteConfirm
          student={deleteTarget}
          onConfirm={handleDelete}
          onCancel={closeModal}
          loading={deleting}
        />
      </Modal>

      {/* Toasts */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
