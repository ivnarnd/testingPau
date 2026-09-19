'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';

export default function AdminDashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuthAndFetch() {
      try {
        const authRes = await fetch('/api/auth/me');
        if (!authRes.ok) {
          router.push('/admin');
          return;
        }
        setAuthorized(true);
        fetchData();
      } catch (err) {
        console.error('Error enviando autenticación:', err);
        router.push('/admin');
      }
    }
    checkAuthAndFetch();
  }, [router]);

  async function fetchData() {
    try {
      setLoading(true);
      const [apptsRes, patsRes] = await Promise.all([
        fetch('/api/appointments'),
        fetch('/api/patients')
      ]);

      if (apptsRes.ok && patsRes.ok) {
        const apptsData = await apptsRes.json();
        const patsData = await patsRes.json();
        setAppointments(apptsData);
        setPatients(patsData);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }

  // Handle status update of appointment
  const handleStatusUpdate = async (apptId, newStatus) => {
    try {
      const res = await fetch(`/api/appointments/${apptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setAppointments(prev =>
          prev.map(appt => appt.id === apptId ? { ...appt, status: newStatus } : appt)
        );
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  if (!authorized) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <i className="fas fa-spinner fa-spin fa-2x" style={{ marginBottom: '1rem', color: 'var(--primary)' }}></i>
        <p>Verificando credenciales del servidor...</p>
      </div>
    );
  }

  // Calculate metrics
  const todayStr = new Date().toISOString().split('T')[0];
  
  const todayAppts = appointments.filter(a => a.date === todayStr);
  const pendingToday = todayAppts.filter(a => a.status === 'pendiente').length;
  const completedToday = todayAppts.filter(a => a.status === 'realizado').length;
  const totalPats = patients.length;
  const totalPending = appointments.filter(a => a.status === 'pendiente').length;

  return (
    <div className="admin-layout">
      <AdminSidebar />
      
      <main className="admin-main">
        <div className="admin-header">
          <div>
            <h2>Hola, Paula</h2>
            <p style={{ color: 'var(--text-muted)' }}>Panel del día de hoy: {new Date().toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="admin-header-actions">
            <button className="btn-primary" onClick={fetchData} disabled={loading}>
              <i className={`fas fa-sync-alt ${loading ? 'fa-spin' : ''}`}></i> Actualizar
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="far fa-calendar"></i>
            </div>
            <div className="stat-info">
              <h5>Turnos de Hoy</h5>
              <p>{todayAppts.length}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--success)', background: 'rgba(42, 157, 143, 0.1)' }}>
              <i className="fas fa-hourglass-half"></i>
            </div>
            <div className="stat-info">
              <h5>Pendientes Hoy</h5>
              <p>{pendingToday}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--primary)', background: 'rgba(202, 142, 130, 0.1)' }}>
              <i className="fas fa-user-injured"></i>
            </div>
            <div className="stat-info">
              <h5>Pacientes Totales</h5>
              <p>{totalPats}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--info)', background: 'rgba(69, 123, 157, 0.1)' }}>
              <i className="fas fa-calendar-check"></i>
            </div>
            <div className="stat-info">
              <h5>Pendientes Totales</h5>
              <p>{totalPending}</p>
            </div>
          </div>
        </div>

        {/* Today's Schedule Card */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h3>Turnos de Hoy</h3>
            <span className="badge badge-realizado" style={{ textTransform: 'none' }}>
              {completedToday} / {todayAppts.length} Realizados
            </span>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <i className="fas fa-spinner fa-spin fa-2x"></i> Cargando turnos...
            </div>
          ) : todayAppts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', border: '1px dashed var(--bg-darker)', borderRadius: '8px' }}>
              <i className="far fa-calendar-times fa-3x" style={{ marginBottom: '1rem', color: 'var(--secondary)' }}></i>
              <p>No hay turnos programados para el día de hoy.</p>
              <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => router.push('/turnos')}>
                <i className="fas fa-plus"></i> Reservar un Turno
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Hora</th>
                    <th>Paciente</th>
                    <th>Tratamiento</th>
                    <th>Contacto</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {todayAppts.sort((a, b) => a.time.localeCompare(b.time)).map((appt) => (
                    <tr key={appt.id}>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{appt.time} hs</td>
                      <td style={{ fontWeight: 600 }}>{appt.patientName}</td>
                      <td>{appt.service}</td>
                      <td>
                        <div style={{ fontSize: '0.85rem' }}>{appt.patientPhone}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{appt.patientEmail}</div>
                      </td>
                      <td>
                        <span className={`badge badge-${appt.status}`}>
                          {appt.status}
                        </span>
                      </td>
                      <td>
                        {appt.status === 'pendiente' ? (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              onClick={() => handleStatusUpdate(appt.id, 'realizado')}
                              className="btn-primary"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', backgroundColor: 'var(--success)', borderColor: 'var(--success)' }}
                              title="Marcar como Realizado"
                            >
                              <i className="fas fa-check"></i>
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(appt.id, 'cancelado')}
                              className="btn-danger"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                              title="Cancelar Turno"
                            >
                              <i className="fas fa-times"></i>
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            Sin acciones
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
