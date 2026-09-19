'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';

export default function AdminAppointments() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos'); // todos, pendiente, realizado, cancelado
  const [timeFilter, setTimeFilter] = useState('todos'); // todos, hoy, proximos, pasados
  const [serviceFilter, setServiceFilter] = useState('todos');

  useEffect(() => {
    async function checkAuthAndFetch() {
      try {
        const authRes = await fetch('/api/auth/me');
        if (!authRes.ok) {
          router.push('/admin');
          return;
        }
        setAuthorized(true);
        fetchAppointments();
      } catch (err) {
        console.error('Error checking auth:', err);
        router.push('/admin');
      }
    }
    checkAuthAndFetch();
  }, [router]);

  async function fetchAppointments() {
    try {
      setLoading(true);
      const res = await fetch('/api/appointments');
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  }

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

  // Filter calculations
  const todayStr = new Date().toISOString().split('T')[0];

  const filteredAppointments = appointments.filter(appt => {
    // 1. Search filter
    const matchesSearch = appt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          appt.patientPhone.includes(searchTerm) ||
                          appt.patientEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Status filter
    const matchesStatus = statusFilter === 'todos' || appt.status === statusFilter;
    
    // 3. Service filter
    const matchesService = serviceFilter === 'todos' || appt.service === serviceFilter;
    
    // 4. Time filter
    let matchesTime = true;
    if (timeFilter === 'hoy') {
      matchesTime = appt.date === todayStr;
    } else if (timeFilter === 'proximos') {
      matchesTime = appt.date >= todayStr;
    } else if (timeFilter === 'pasados') {
      matchesTime = appt.date < todayStr;
    }

    return matchesSearch && matchesStatus && matchesService && matchesTime;
  });

  return (
    <div className="admin-layout">
      <AdminSidebar />
      
      <main className="admin-main">
        <div className="admin-header">
          <div>
            <h2>Gestionar Turnos</h2>
            <p style={{ color: 'var(--text-muted)' }}>Visualiza, filtra y administra las citas agendadas por los pacientes.</p>
          </div>
          <div className="admin-header-actions">
            <button className="btn-primary" onClick={() => router.push('/turnos')}>
              <i className="fas fa-plus"></i> Nuevo Turno
            </button>
          </div>
        </div>

        {/* Filters Card */}
        <div className="admin-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="search-bar-container" style={{ marginBottom: '0' }}>
            <div>
              <input
                type="text"
                placeholder="Buscar por paciente, teléfono..."
                className="form-control"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div>
              <select 
                className="form-control" 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="todos">Todos los Estados</option>
                <option value="pendiente">Pendientes</option>
                <option value="realizado">Realizados</option>
                <option value="cancelado">Cancelados</option>
              </select>
            </div>
            
            <div>
              <select 
                className="form-control" 
                value={timeFilter} 
                onChange={(e) => setTimeFilter(e.target.value)}
              >
                <option value="todos">Cualquier Fecha</option>
                <option value="hoy">Hoy</option>
                <option value="proximos">Próximos turnos</option>
                <option value="pasados">Historial pasado</option>
              </select>
            </div>

            <div>
              <select 
                className="form-control" 
                value={serviceFilter} 
                onChange={(e) => setServiceFilter(e.target.value)}
              >
                <option value="todos">Todos los Servicios</option>
                <option value="DLM">DLM</option>
                <option value="MEP Beauty">MEP Beauty</option>
                <option value="MEP Sport">MEP Sport</option>
                <option value="Rehabilitación Traumatológica">Rehab. Traumatológica</option>
              </select>
            </div>
          </div>
        </div>

        {/* Appointments Table */}
        <div className="admin-card">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <i className="fas fa-spinner fa-spin fa-2x"></i> Cargando citas...
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <i className="far fa-folder-open fa-3x" style={{ marginBottom: '1rem', color: 'var(--secondary)' }}></i>
              <p>No se encontraron turnos con los filtros actuales.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Hora</th>
                    <th>Paciente</th>
                    <th>Tratamiento</th>
                    <th>Comentario</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAppointments.map((appt) => (
                    <tr key={appt.id}>
                      <td style={{ fontWeight: 600 }}>
                        {appt.date.split('-').reverse().join('/')}
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {appt.time} hs
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{appt.patientName}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {appt.patientPhone} | {appt.patientEmail}
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                          {appt.service}
                        </span>
                      </td>
                      <td style={{ maxWidth: '250px', fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                        {appt.notes ? `"${appt.notes}"` : <span style={{ fontStyle: 'italic', opacity: 0.5 }}>Ninguno</span>}
                      </td>
                      <td>
                        <span className={`badge badge-${appt.status}`}>
                          {appt.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          {appt.status !== 'realizado' && (
                            <button
                              onClick={() => handleStatusUpdate(appt.id, 'realizado')}
                              className="btn-primary"
                              style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--success)', borderColor: 'var(--success)' }}
                              title="Marcar como Realizado"
                            >
                              <i className="fas fa-check"></i>
                            </button>
                          )}
                          {appt.status !== 'cancelado' && (
                            <button
                              onClick={() => handleStatusUpdate(appt.id, 'cancelado')}
                              className="btn-danger"
                              style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                              title="Cancelar Turno"
                            >
                              <i className="fas fa-times"></i>
                            </button>
                          )}
                          {appt.status !== 'pendiente' && (
                            <button
                              onClick={() => handleStatusUpdate(appt.id, 'pendiente')}
                              className="btn-secondary"
                              style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                              title="Marcar como Pendiente"
                            >
                              <i className="fas fa-undo"></i>
                            </button>
                          )}
                        </div>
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
