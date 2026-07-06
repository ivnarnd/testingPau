import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

export async function GET() {
  try {
    const db = await readDB();
    // Sort appointments: latest first
    const sorted = [...db.appointments].sort((a, b) => {
      return new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`);
    });
    return NextResponse.json(sorted);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { patientName, patientEmail, patientPhone, service, date, time, notes, birthdate } = body;
    
    if (!patientName || !patientEmail || !patientPhone || !service || !date || !time) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }
    
    const db = await readDB();
    
    // Check if appointment already exists at that date & time (and is active)
    const slotTaken = db.appointments.some(
      appt => appt.date === date && appt.time === time && appt.status === 'pendiente'
    );
    if (slotTaken) {
      return NextResponse.json({ error: 'El horario seleccionado ya está reservado.' }, { status: 400 });
    }
    
    // Check if patient already exists, if not, create
    let patient = db.patients.find(
      p => p.email.toLowerCase() === patientEmail.toLowerCase() || p.phone === patientPhone
    );
    
    if (!patient) {
      const newPatientId = `pat_${Date.now()}`;
      patient = {
        id: newPatientId,
        name: patientName,
        email: patientEmail,
        phone: patientPhone,
        birthdate: birthdate || '',
        occupation: '',
        antecedents: '',
        clinicalHistory: []
      };
      db.patients.push(patient);
    }
    
    // Add appointment
    const newAppt = {
      id: `appt_${Date.now()}`,
      patientName,
      patientEmail,
      patientPhone,
      service,
      date,
      time,
      notes: notes || '',
      status: 'pendiente'
    };
    
    db.appointments.push(newAppt);
    await writeDB(db);
    
    return NextResponse.json({ success: true, appointment: newAppt }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
