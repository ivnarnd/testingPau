'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const SERVICES = [
  { id: 'DLM', name: 'Drenaje Linfático Manual (DLM)', icon: 'fa-hands-holding-circle', duration: '60 min', desc: 'Estimulación del sistema linfático mediante presiones suaves para reducir inflamaciones.' },
  { id: 'MEP Beauty', name: 'MEP Beauty', icon: 'fa-hand-holding-heart', duration: '45 min', desc: 'Aplicación microgalvánica estética subcutánea para generar colágeno y reparar tejidos.' },
  { id: 'MEP Sport', name: 'MEP Sport', icon: 'fa-dumbbell', duration: '45 min', desc: 'Terapia galvánica percutánea en lesiones de tendones, ligamentos o músculos.' },
  { id: 'Rehabilitación Traumatológica', name: 'Rehabilitación Traumatológica', icon: 'fa-bone', duration: '60 min', desc: 'Recuperación física post-operatoria o por esguinces, fracturas y lesiones articulares.' }
];

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30'
];

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null); // String YYYY-MM-DD
  const [selectedTime, setSelectedTime] = useState(null);
  const [existingAppointments, setExistingAppointments] = useState([]);
  
  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    birthdate: '',
    notes: ''
  });

  // Calendar Month Navigation
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // 0-indexed

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successAppt, setSuccessAppt] = useState(null);

  // Fetch all appointments on mount to check for occupied slots
  useEffect(() => {
    async function fetchAppointments() {
      try {
        const res = await fetch('/api/appointments');
        if (res.ok) {
          const data = await res.json();
          setExistingAppointments(data);
        }
      } catch (err) {
        console.error('Error fetching appointments:', err);
      }
    }
    fetchAppointments();
  }, [step]); // Refetch when step changes (e.g. to ensure up-to-date slots)

  const handleNextStep = () => {
    if (step === 1 && !selectedService) return;
    if (step === 2 && (!selectedDate || !selectedTime)) return;
    if (step === 3) {
      if (!formData.name || !formData.email || !formData.phone) {
        setError('Por favor, completa todos los campos obligatorios.');
        return;
      }
      setError(null);
    }
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => prev - 1);
    setError(null);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    setError(null);

    const payload = {
      patientName: formData.name,
      patientEmail: formData.email,
      patientPhone: formData.phone,
      birthdate: formData.birthdate,
      service: selectedService.name,
      date: selectedDate,
      time: selectedTime,
      notes: formData.notes
    };

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Ocurrió un error al reservar el turno.');
      }

      setSuccessAppt(data.appointment);
      setStep(5); // Success step
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper: check if a date string is already reserved at a specific time
  const isSlotTaken = (dateStr, timeStr) => {
    return existingAppointments.some(
      appt => appt.date === dateStr && appt.time === timeStr && appt.status !== 'cancelado'
    );
  };

  // Calendar Generators
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday

  const handleMonthPrev = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleMonthNext = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const monthsList = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const days = [];

    // Adjust first day to start on Monday (if Sunday = 0, make it 7. We want Mon=1, Tue=2...)
    let startingIndex = firstDay === 0 ? 6 : firstDay - 1;

    // Empty spaces before first day of the month
    for (let i = 0; i < startingIndex; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day-empty"></div>);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      const isWeekend = date.getDay() === 0 || date.getDay() === 6; // Sunday or Saturday
      const isPast = date < today;
      const isDisabled = isWeekend || isPast;

      const isSelected = selectedDate === dateString;
      const isCurrentDay = today.getDate() === day && today.getMonth() === currentMonth && today.getFullYear() === currentYear;

      days.push(
        <button
          key={`day-${day}`}
          type="button"
          className={`calendar-day-btn ${isSelected ? 'selected' : ''} ${isCurrentDay ? 'today' : ''}`}
          disabled={isDisabled}
          onClick={() => {
            setSelectedDate(dateString);
            setSelectedTime(null); // Reset time when date changes
          }}
        >
          {day}
        </button>
      );
    }

    return days;
  };

  return (
    <>
      <Navbar />
      <main className="main-content" style={{ backgroundColor: 'var(--bg-color)', minHeight: '90vh' }}>
        <div className="booking-container">
          <h2 className="booking-title">Reserva de Turnos</h2>

          {/* Stepper Header (Only show for steps 1-4) */}
          {step <= 4 && (
            <div className="stepper">
              <div className={`step-item ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                <div className="step-circle">1</div>
                <div className="step-label">Servicio</div>
              </div>
              <div className={`step-item ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
                <div className="step-circle">2</div>
                <div className="step-label">Fecha y Hora</div>
              </div>
              <div className={`step-item ${step >= 3 ? 'active' : ''} ${step > 3 ? 'completed' : ''}`}>
                <div className="step-circle">3</div>
                <div className="step-label">Tus Datos</div>
              </div>
              <div className={`step-item ${step >= 4 ? 'active' : ''} ${step > 4 ? 'completed' : ''}`}>
                <div className="step-circle">4</div>
                <div className="step-label">Confirmación</div>
              </div>
            </div>
          )}

          {error && (
            <div className="alert alert-danger" style={{ 
              backgroundColor: 'rgba(230, 57, 70, 0.1)', 
              color: 'var(--error)', 
              padding: '1rem', 
              borderRadius: '8px', 
              marginBottom: '1.5rem',
              fontWeight: 600
            }}>
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          {/* Step 1: Select Service */}
          {step === 1 && (
            <div>
              <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Selecciona un tratamiento:</h3>
              <div className="service-options">
                {SERVICES.map((srv) => (
                  <div 
                    key={srv.id}
                    className={`service-opt-card ${selectedService?.id === srv.id ? 'selected' : ''}`}
                    onClick={() => setSelectedService(srv)}
                  >
                    <i className={`fas ${srv.icon}`}></i>
                    <h4>{srv.name}</h4>
                    <p style={{ fontWeight: 600, color: 'var(--secondary)', marginBottom: '0.5rem' }}>
                      <i className="far fa-clock"></i> {srv.duration}
                    </p>
                    <p>{srv.desc}</p>
                  </div>
                ))}
              </div>
              <div className="wizard-actions" style={{ justifyContent: 'flex-end' }}>
                <button 
                  className="btn-primary" 
                  disabled={!selectedService}
                  onClick={handleNextStep}
                >
                  Siguiente paso <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Select Date & Time */}
          {step === 2 && (
            <div>
              <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>
                Selecciona Fecha y Hora para: <strong style={{ color: 'var(--secondary)' }}>{selectedService?.name}</strong>
              </h3>
              
              <div className="scheduler-grid">
                {/* Calendar Picker */}
                <div className="calendar-picker">
                  <div className="calendar-header">
                    <button type="button" className="calendar-nav-btn" onClick={handleMonthPrev}>
                      <i className="fas fa-chevron-left"></i>
                    </button>
                    <h4>{monthsList[currentMonth]} {currentYear}</h4>
                    <button type="button" className="calendar-nav-btn" onClick={handleMonthNext}>
                      <i className="fas fa-chevron-right"></i>
                    </button>
                  </div>
                  
                  <div className="calendar-weekdays">
                    <div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div>
                    <div style={{ color: '#aaa' }}>Sáb</div><div style={{ color: '#aaa' }}>Dom</div>
                  </div>
                  
                  <div className="calendar-days">
                    {renderCalendarDays()}
                  </div>
                </div>

                {/* Time Picker */}
                <div className="time-picker">
                  <h4>Horarios Disponibles</h4>
                  {!selectedDate ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', margin: 'auto' }}>
                      Por favor, selecciona una fecha en el calendario primero.
                    </p>
                  ) : (
                    <div className="time-slots">
                      {TIME_SLOTS.map((time) => {
                        const taken = isSlotTaken(selectedDate, time);
                        return (
                          <button
                            key={time}
                            type="button"
                            className={`time-slot-btn ${selectedTime === time ? 'selected' : ''}`}
                            disabled={taken}
                            onClick={() => setSelectedTime(time)}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {selectedDate && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'center' }}>
                      * El tratamiento dura aproximadamente {selectedService?.duration}.
                    </p>
                  )}
                </div>
              </div>

              <div className="wizard-actions">
                <button className="btn-secondary" onClick={handlePrevStep}>
                  <i className="fas fa-arrow-left"></i> Atrás
                </button>
                <button 
                  className="btn-primary" 
                  disabled={!selectedDate || !selectedTime}
                  onClick={handleNextStep}
                >
                  Siguiente paso <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Enter Patient Details */}
          {step === 3 && (
            <div>
              <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Completa tu información personal:</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="form-group">
                  <label htmlFor="name">Nombre y Apellido *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-control"
                    placeholder="Ej. Juan Pérez"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Teléfono / Celular (WhatsApp) *</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="form-control"
                    placeholder="Ej. +54 9 298 4556677"
                    value={formData.phone}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="form-group">
                  <label htmlFor="email">Correo Electrónico *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-control"
                    placeholder="Ej. juan.perez@email.com"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="birthdate">Fecha de Nacimiento</label>
                  <input
                    type="date"
                    id="birthdate"
                    name="birthdate"
                    className="form-control"
                    value={formData.birthdate}
                    onChange={handleFormChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="notes">Motivo de consulta o Comentario adicional (Opcional)</label>
                <textarea
                  id="notes"
                  name="notes"
                  className="form-control"
                  rows="4"
                  placeholder="Describe brevemente los síntomas, dolor o motivo del turno..."
                  value={formData.notes}
                  onChange={handleFormChange}
                ></textarea>
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                * Los campos marcados con asterisco (*) son obligatorios.
              </p>

              <div className="wizard-actions">
                <button className="btn-secondary" onClick={handlePrevStep}>
                  <i className="fas fa-arrow-left"></i> Atrás
                </button>
                <button 
                  className="btn-primary" 
                  disabled={!formData.name || !formData.email || !formData.phone}
                  onClick={handleNextStep}
                >
                  Siguiente paso <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Booking Summary */}
          {step === 4 && (
            <div>
              <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>Resumen del Turno</h3>
              
              <div className="booking-summary-card">
                <div className="summary-row">
                  <div className="summary-label">Tratamiento:</div>
                  <div className="summary-value" style={{ fontWeight: 700, color: 'var(--primary)' }}>{selectedService?.name}</div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">Fecha:</div>
                  <div className="summary-value">
                    {selectedDate.split('-').reverse().join('/')}
                  </div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">Horario:</div>
                  <div className="summary-value" style={{ fontWeight: 700 }}>{selectedTime} hs</div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">Paciente:</div>
                  <div className="summary-value">{formData.name}</div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">Teléfono:</div>
                  <div className="summary-value">{formData.phone}</div>
                </div>
                <div className="summary-row">
                  <div className="summary-label">Email:</div>
                  <div className="summary-value">{formData.email}</div>
                </div>
                {formData.notes && (
                  <div className="summary-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                    <div className="summary-label" style={{ marginBottom: '0.25rem' }}>Notas adicionales:</div>
                    <div className="summary-value" style={{ textAlign: 'left', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                      "{formData.notes}"
                    </div>
                  </div>
                )}
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>
                Al hacer clic en "Confirmar Turno", tu turno quedará agendado y reservado de inmediato.
              </p>

              <div className="wizard-actions">
                <button className="btn-secondary" onClick={handlePrevStep} disabled={loading}>
                  <i className="fas fa-arrow-left"></i> Atrás
                </button>
                <button 
                  className="btn-primary" 
                  onClick={handleConfirmBooking}
                  disabled={loading}
                >
                  {loading ? (
                    <>Reservando... <i className="fas fa-spinner fa-spin"></i></>
                  ) : (
                    <>Confirmar Turno <i className="fas fa-check"></i></>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Success Screen */}
          {step === 5 && successAppt && (
            <div className="booking-success">
              <i className="fas fa-check-circle"></i>
              <h3>¡Turno Reservado con Éxito!</h3>
              <p>Tu cita ha sido agendada correctamente. A continuación, tienes los detalles de tu turno:</p>
              
              <div className="booking-summary-card" style={{ maxWidth: '500px', margin: '0 auto 2rem', textAlign: 'left' }}>
                <div className="summary-row">
                  <span className="summary-label">Código de Reserva:</span>
                  <span className="summary-value" style={{ fontFamily: 'monospace', fontSize: '1rem', color: 'var(--primary)', fontWeight: 700 }}>
                    {successAppt.id.toUpperCase()}
                  </span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Tratamiento:</span>
                  <span className="summary-value" style={{ fontWeight: 700 }}>{successAppt.service}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Fecha:</span>
                  <span className="summary-value">{successAppt.date.split('-').reverse().join('/')}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Hora:</span>
                  <span className="summary-value" style={{ fontWeight: 700 }}>{successAppt.time} hs</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Profesional:</span>
                  <span className="summary-value">Lic. Paula Calvo</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <Link href="/" className="btn-secondary">
                  <i className="fas fa-home"></i> Volver al Inicio
                </Link>
                <button 
                  className="btn-primary"
                  onClick={() => window.print()}
                >
                  <i className="fas fa-print"></i> Imprimir Comprobante
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
