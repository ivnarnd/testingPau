'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';
import PainChart from '@/components/PainChart';

export default function PatientProfile() {
  const router = useRouter();
  const { id } = useParams();
  const [authorized, setAuthorized] = useState(false);
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit Patient Info State
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [infoForm, setInfoForm] = useState({
    name: '',
    email: '',
    phone: '',
    birthdate: '',
    occupation: '',
    antecedents: ''
  });

  // Add Session Form State
  const [showAddSession, setShowAddSession] = useState(false);
  const [sessionForm, setSessionForm] = useState({
    date: new Date().toISOString().split('T')[0],
    motive: '',
    evolution: '',
    treatment: '',
    painLevel: 5
  });
  const [submittingSession, setSubmittingSession] = useState(false);

  useEffect(() => {
    async function checkAuthAndFetch() {
      try {
        const authRes = await fetch('/api/auth/me');
        if (!authRes.ok) {
          router.push('/admin');
          return;
        }
        setAuthorized(true);
        fetchPatientData();
      } catch (err) {
        console.error('Error checking auth:', err);
        router.push('/admin');
      }
    }
    checkAuthAndFetch();
  }, [id, router]);

  async function fetchPatientData() {
    try {
      setLoading(true);
      const res = await fetch(`/api/patients/${id}`);
      if (!res.ok) {
        throw new Error('No se pudo encontrar el paciente.');
      }
      const data = await res.json();
      setPatient(data);
      // Initialize edit form details
      setInfoForm({
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        birthdate: data.birthdate || '',
        occupation: data.occupation || '',
        antecedents: data.antecedents || ''
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/patients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateInfo',
          patientData: infoForm
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setPatient(data.patient);
      setIsEditingInfo(false);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSessionSubmit = async (e) => {
    e.preventDefault();
    setSubmittingSession(true);
    try {
      const res = await fetch(`/api/patients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'addSession',
          session: sessionForm
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setPatient(data.patient);
      setShowAddSession(false);
      // Reset form
      setSessionForm({
        date: new Date().toISOString().split('T')[0],
        motive: '',
        evolution: '',
        treatment: '',
        painLevel: 5
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingSession(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este registro de sesión? Esta acción no se puede deshacer.')) return;
    try {
      const res = await fetch(`/api/patients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'deleteSession',
          sessionId
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setPatient(data.patient);
    } catch (err) {
      alert(err.message);
    }
  };

  const getPainLevelClass = (level) => {
    if (level <= 3) return 'timeline-pain-badge timeline-pain-low';
    if (level <= 6) return 'timeline-pain-badge timeline-pain-med';
    return 'timeline-pain-badge timeline-pain-high';
  };

  if (!authorized) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <i className="fas fa-spinner fa-spin fa-2x" style={{ marginBottom: '1rem', color: 'var(--primary)' }}></i>
        <p>Verificando credenciales del servidor...</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            <i className="fas fa-spinner fa-spin fa-3x" style={{ marginBottom: '1rem', color: 'var(--primary)' }}></i>
            <p>Cargando ficha del paciente...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-main">
          <div className="alert alert-danger" style={{ backgroundColor: 'rgba(230, 57, 70, 0.1)', color: 'var(--error)', padding: '1.5rem', borderRadius: '8px' }}>
            <h3><i className="fas fa-exclamation-triangle"></i> Error</h3>
            <p style={{ marginTop: '0.5rem' }}>{error || 'No se pudo cargar la información del paciente solicitado.'}</p>
            <button className="btn-secondary" style={{ marginTop: '1rem' }} onClick={() => router.push('/admin/pacientes')}>
              Volver al directorio
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />
      
      <main className="admin-main">
        <div className="admin-header">
          <div>
            <span 
              onClick={() => router.push('/admin/pacientes')} 
              style={{ cursor: 'pointer', color: 'var(--secondary)', fontWeight: 700, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}
            >
              <i className="fas fa-chevron-left"></i> Volver a Pacientes
            </span>
            <h2>Ficha Médica de Paciente</h2>
          </div>
        </div>

        <div className="patient-profile-grid">
          {/* Left Sidebar: General Info */}
          <div className="patient-info-sidebar">
            <div className="patient-avatar">
              {patient.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            
            {!isEditingInfo ? (
              <div>
                <h3>{patient.name}</h3>
                
                <div className="patient-detail-item">
                  <div className="patient-detail-label">Teléfono</div>
                  <div className="patient-detail-val">{patient.phone}</div>
                </div>
                <div className="patient-detail-item">
                  <div className="patient-detail-label">Email</div>
                  <div className="patient-detail-val">{patient.email}</div>
                </div>
                <div className="patient-detail-item">
                  <div className="patient-detail-label">Fecha Nac.</div>
                  <div className="patient-detail-val">
                    {patient.birthdate ? patient.birthdate.split('-').reverse().join('/') : <span style={{ opacity: 0.5 }}>No Registrado</span>}
                  </div>
                </div>
                <div className="patient-detail-item">
                  <div className="patient-detail-label">Ocupación</div>
                  <div className="patient-detail-val">
                    {patient.occupation || <span style={{ opacity: 0.5, fontStyle: 'italic' }}>No Registrado</span>}
                  </div>
                </div>
                <div className="patient-detail-item">
                  <div className="patient-detail-label">Antecedentes Médicos</div>
                  <div className="patient-detail-val" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
                    {patient.antecedents || <span style={{ opacity: 0.5, fontStyle: 'italic' }}>Sin antecedentes registrados</span>}
                  </div>
                </div>
                
                <button 
                  onClick={() => setIsEditingInfo(true)} 
                  className="btn-secondary" 
                  style={{ width: '100%', marginTop: '1.5rem' }}
                >
                  <i className="fas fa-edit"></i> Editar Datos
                </button>
              </div>
            ) : (
              <form onSubmit={handleInfoSubmit}>
                <h4 style={{ marginBottom: '1rem', color: 'var(--primary)', textAlign: 'center' }}>Editar Datos del Paciente</h4>
                
                <div className="form-group">
                  <label htmlFor="edit_name">Nombre *</label>
                  <input
                    type="text"
                    id="edit_name"
                    className="form-control"
                    value={infoForm.name}
                    onChange={(e) => setInfoForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="edit_phone">Teléfono *</label>
                  <input
                    type="tel"
                    id="edit_phone"
                    className="form-control"
                    value={infoForm.phone}
                    onChange={(e) => setInfoForm(prev => ({ ...prev, phone: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="edit_email">Email *</label>
                  <input
                    type="email"
                    id="edit_email"
                    className="form-control"
                    value={infoForm.email}
                    onChange={(e) => setInfoForm(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="edit_birthdate">Fecha de Nacimiento</label>
                  <input
                    type="date"
                    id="edit_birthdate"
                    className="form-control"
                    value={infoForm.birthdate}
                    onChange={(e) => setInfoForm(prev => ({ ...prev, birthdate: e.target.value }))}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="edit_occupation">Ocupación</label>
                  <input
                    type="text"
                    id="edit_occupation"
                    className="form-control"
                    value={infoForm.occupation}
                    onChange={(e) => setInfoForm(prev => ({ ...prev, occupation: e.target.value }))}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="edit_antecedents">Antecedentes Médicos</label>
                  <textarea
                    id="edit_antecedents"
                    className="form-control"
                    rows="4"
                    value={infoForm.antecedents}
                    onChange={(e) => setInfoForm(prev => ({ ...prev, antecedents: e.target.value }))}
                  ></textarea>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ flex: 1, padding: '0.5rem' }}
                    onClick={() => setIsEditingInfo(false)}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary" 
                    style={{ flex: 1, padding: '0.5rem' }}
                  >
                    Guardar
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Main Container: History and Graph */}
          <div>
            {/* SVG Pain Evolution Chart */}
            <PainChart sessions={patient.clinicalHistory} />

            {/* Clinical History Section */}
            <div className="admin-card">
              <div className="admin-card-header" style={{ marginBottom: '1.5rem' }}>
                <h3>Historial Clínico</h3>
                <button 
                  onClick={() => setShowAddSession(!showAddSession)} 
                  className="btn-primary"
                  style={{ gap: '0.4rem' }}
                >
                  <i className={`fas ${showAddSession ? 'fa-times' : 'fa-notes-medical'}`}></i>
                  {showAddSession ? 'Cancelar' : 'Registrar Nueva Sesión'}
                </button>
              </div>

              {/* Add Session Form */}
              {showAddSession && (
                <div className="admin-card" style={{ border: '1.5px solid var(--primary)', animation: 'fadeDown 0.3s forwards', marginBottom: '2.5rem' }}>
                  <h4 style={{ color: 'var(--primary)', marginBottom: '1.5rem' }}>Registrar Nueva Sesión de Kinesiología</h4>
                  
                  <form onSubmit={handleSessionSubmit}>
                    <div className="responsive-grid-2">
                      <div className="form-group">
                        <label htmlFor="ses_date">Fecha de Sesión *</label>
                        <input
                          type="date"
                          id="ses_date"
                          className="form-control"
                          value={sessionForm.date}
                          onChange={(e) => setSessionForm(prev => ({ ...prev, date: e.target.value }))}
                          required
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="ses_pain">Nivel de Dolor (Escala EVA: 0 - 10) *</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.2rem 0' }}>
                          <input
                            type="range"
                            id="ses_pain"
                            min="0"
                            max="10"
                            step="1"
                            style={{ flex: 1, accentColor: 'var(--primary)' }}
                            value={sessionForm.painLevel}
                            onChange={(e) => setSessionForm(prev => ({ ...prev, painLevel: parseInt(e.target.value, 10) }))}
                          />
                          <span style={{ fontWeight: 800, fontSize: '1.2rem', minWidth: '40px', textAlign: 'center', background: 'var(--bg-color)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                            {sessionForm.painLevel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="ses_motive">Motivo de la Sesión / Síntomas *</label>
                      <input
                        type="text"
                        id="ses_motive"
                        className="form-control"
                        placeholder="Ej. Control evolutivo de tendinitis, dolor lumbar agudo..."
                        value={sessionForm.motive}
                        onChange={(e) => setSessionForm(prev => ({ ...prev, motive: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="ses_evolution">Evolución / Observación Clínica *</label>
                      <textarea
                        id="ses_evolution"
                        className="form-control"
                        rows="3"
                        placeholder="Describe el progreso del paciente, rangos de movimiento, respuesta a la palpación..."
                        value={sessionForm.evolution}
                        onChange={(e) => setSessionForm(prev => ({ ...prev, evolution: e.target.value }))}
                        required
                      ></textarea>
                    </div>

                    <div className="form-group">
                      <label htmlFor="ses_treatment">Tratamiento Realizado / Ejercicios *</label>
                      <textarea
                        id="ses_treatment"
                        className="form-control"
                        rows="3"
                        placeholder="Ej. Aplicación de MEP Sport 3 min, movilizaciones articulares pasivas, plan excéntrico..."
                        value={sessionForm.treatment}
                        onChange={(e) => setSessionForm(prev => ({ ...prev, treatment: e.target.value }))}
                        required
                      ></textarea>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                      <button 
                        type="button" 
                        className="btn-secondary" 
                        onClick={() => setShowAddSession(false)}
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        className="btn-primary" 
                        disabled={submittingSession}
                      >
                        {submittingSession ? 'Guardando...' : 'Guardar Sesión'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Sessions Timeline */}
              {!patient.clinicalHistory || patient.clinicalHistory.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', border: '1px dashed var(--bg-darker)', borderRadius: '8px' }}>
                  <i className="fas fa-notes-medical fa-3x" style={{ marginBottom: '1rem', color: 'var(--secondary)', opacity: 0.7 }}></i>
                  <p>Aún no hay registros en el historial clínico de este paciente.</p>
                  <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Haz clic en "Registrar Nueva Sesión" para documentar la primera consulta.</p>
                </div>
              ) : (
                <div className="timeline">
                  {patient.clinicalHistory.map((ses) => (
                    <div key={ses.id} className="timeline-event">
                      <div className="timeline-marker"></div>
                      
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <span className="timeline-date">
                            <i className="far fa-calendar-alt"></i> {ses.date.split('-').reverse().join('/')}
                          </span>
                          <span className={getPainLevelClass(ses.painLevel)}>
                            Dolor EVA: {ses.painLevel} / 10
                          </span>
                        </div>
                        
                        <div className="timeline-body">
                          <div className="timeline-section-title">Motivo / Síntomas</div>
                          <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>{ses.motive}</p>
                          
                          <div className="timeline-section-title">Evolución Clínica</div>
                          <p style={{ color: 'var(--text-muted)' }}>{ses.evolution}</p>
                          
                          <div className="timeline-section-title">Tratamiento & Técnicas</div>
                          <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>{ses.treatment}</p>
                        </div>
                        
                        <div className="timeline-actions">
                          <button 
                            onClick={() => handleDeleteSession(ses.id)}
                            className="btn-danger" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}
                          >
                            <i className="far fa-trash-alt"></i> Eliminar Registro
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
