'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';

export default function AdminPatients() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Registration Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: '',
    email: '',
    phone: '',
    birthdate: '',
    occupation: '',
    antecedents: ''
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function checkAuthAndFetch() {
      try {
        const authRes = await fetch('/api/auth/me');
        if (!authRes.ok) {
          router.push('/admin');
          return;
        }
        setAuthorized(true);
        fetchPatients();
      } catch (err) {
        console.error('Error checking auth:', err);
        router.push('/admin');
      }
    }
    checkAuthAndFetch();
  }, [router]);

  async function fetchPatients() {
    try {
      setLoading(true);
      const res = await fetch('/api/patients');
      if (res.ok) {
        const data = await res.json();
        setPatients(data);
      }
    } catch (err) {
      console.error('Error fetching patients:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPatient(prev => ({ ...prev, [name]: value }));
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setSubmitting(true);

    if (!newPatient.name || !newPatient.email || !newPatient.phone) {
      setFormError('Nombre, Email y Teléfono son obligatorios.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPatient)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Ocurrió un error al registrar el paciente.');
      }

      setFormSuccess('Paciente registrado con éxito.');
      setNewPatient({
        name: '',
        email: '',
        phone: '',
        birthdate: '',
        occupation: '',
        antecedents: ''
      });
      setShowAddForm(false);
      fetchPatients(); // Refresh list
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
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

  // Filter patients by search term
  const filteredPatients = patients.filter(pat => 
    pat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pat.phone.includes(searchTerm) ||
    pat.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pat.occupation && pat.occupation.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Helper to calculate age from birthdate
  const calculateAge = (birthdateStr) => {
    if (!birthdateStr) return 'N/R';
    const birth = new Date(birthdateStr);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return `${age} años`;
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      
      <main className="admin-main">
        <div className="admin-header">
          <div>
            <h2>Directorio de Pacientes</h2>
            <p style={{ color: 'var(--text-muted)' }}>Visualiza las fichas de los pacientes y administra sus historiales clínicos.</p>
          </div>
          <div className="admin-header-actions">
            <button 
              className="btn-primary" 
              onClick={() => {
                setShowAddForm(!showAddForm);
                setFormError('');
                setFormSuccess('');
              }}
            >
              <i className={`fas ${showAddForm ? 'fa-times' : 'fa-user-plus'}`}></i> {showAddForm ? 'Cancelar' : 'Nuevo Paciente'}
            </button>
          </div>
        </div>

        {/* Add Patient Collapsible Form */}
        {showAddForm && (
          <div className="admin-card" style={{ border: '1.5px solid var(--primary)', animation: 'fadeDown 0.3s forwards' }}>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Registrar Nuevo Paciente</h3>
            
            {formError && (
              <div style={{ backgroundColor: 'rgba(230, 57, 70, 0.1)', color: 'var(--error)', padding: '0.8rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.2rem', fontWeight: 600 }}>
                {formError}
              </div>
            )}
            
            <form onSubmit={handleAddPatient}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
                <div className="form-group">
                  <label htmlFor="name">Nombre y Apellido *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-control"
                    value={newPatient.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-control"
                    value={newPatient.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Teléfono *</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="form-control"
                    placeholder="+54 9..."
                    value={newPatient.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="responsive-grid-2">
                <div className="form-group">
                  <label htmlFor="birthdate">Fecha de Nacimiento</label>
                  <input
                    type="date"
                    id="birthdate"
                    name="birthdate"
                    className="form-control"
                    value={newPatient.birthdate}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="occupation">Profesión / Ocupación</label>
                  <input
                    type="text"
                    id="occupation"
                    name="occupation"
                    className="form-control"
                    placeholder="Ej. Oficinista, Deportista..."
                    value={newPatient.occupation}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="antecedents">Antecedentes Médicos (Cirugías, esguinces, alergias, enfermedades...)</label>
                <textarea
                  id="antecedents"
                  name="antecedents"
                  className="form-control"
                  rows="3"
                  placeholder="Ej. Operación de meniscos en rodilla izquierda (2022)..."
                  value={newPatient.antecedents}
                  onChange={handleInputChange}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setShowAddForm(false)}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={submitting}
                >
                  {submitting ? 'Registrando...' : 'Registrar Paciente'}
                </button>
              </div>
            </form>
          </div>
        )}

        {formSuccess && (
          <div style={{ backgroundColor: 'rgba(42, 157, 143, 0.1)', color: 'var(--success)', padding: '0.8rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.2rem', fontWeight: 600 }}>
            {formSuccess}
          </div>
        )}

        {/* Search Bar */}
        <div className="admin-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="search-bar-container" style={{ display: 'flex', gap: '1rem', marginBottom: 0 }}>
            <input
              type="text"
              placeholder="Buscar paciente por nombre, email, teléfono o profesión..."
              className="form-control"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Patients Table */}
        <div className="admin-card">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <i className="fas fa-spinner fa-spin fa-2x"></i> Cargando pacientes...
            </div>
          ) : filteredPatients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <i className="fas fa-users-slash fa-3x" style={{ marginBottom: '1rem', color: 'var(--secondary)' }}></i>
              <p>No se encontraron pacientes.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Edad</th>
                    <th>Contacto</th>
                    <th>Ocupación</th>
                    <th>Sesiones</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map((pat) => (
                    <tr key={pat.id}>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {pat.name}
                      </td>
                      <td>{calculateAge(pat.birthdate)}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{pat.phone}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pat.email}</div>
                      </td>
                      <td>{pat.occupation || <span style={{ opacity: 0.5, fontStyle: 'italic' }}>N/R</span>}</td>
                      <td style={{ fontWeight: 700 }}>
                        {pat.clinicalHistory ? pat.clinicalHistory.length : 0}
                      </td>
                      <td>
                        <button
                          onClick={() => router.push(`/admin/pacientes/${pat.id}`)}
                          className="btn-primary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', gap: '0.3rem' }}
                        >
                          <i className="fas fa-folder-open"></i> Historial Clínico
                        </button>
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
