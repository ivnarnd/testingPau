import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const db = await readDB();
    const patient = db.patients.find(p => p.id === id);
    
    if (!patient) {
      return NextResponse.json({ error: 'Paciente no encontrado.' }, { status: 404 });
    }
    
    return NextResponse.json(patient);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, patientData, session, sessionId } = body;
    
    const db = await readDB();
    const patientIndex = db.patients.findIndex(p => p.id === id);
    
    if (patientIndex === -1) {
      return NextResponse.json({ error: 'Paciente no encontrado.' }, { status: 404 });
    }
    
    const patient = db.patients[patientIndex];
    
    if (action === 'updateInfo') {
      // Update general fields
      if (!patientData.name || !patientData.email || !patientData.phone) {
        return NextResponse.json({ error: 'Nombre, Email y Teléfono son obligatorios.' }, { status: 400 });
      }
      db.patients[patientIndex] = {
        ...patient,
        name: patientData.name,
        email: patientData.email,
        phone: patientData.phone,
        birthdate: patientData.birthdate || '',
        occupation: patientData.occupation || '',
        antecedents: patientData.antecedents || ''
      };
    } else if (action === 'addSession') {
      // Add a session to clinical history
      if (!session.motive || !session.evolution || !session.treatment || session.painLevel === undefined) {
        return NextResponse.json({ error: 'Faltan campos obligatorios en la sesión.' }, { status: 400 });
      }
      
      const newSession = {
        id: `ses_${Date.now()}`,
        date: session.date || new Date().toISOString().split('T')[0],
        motive: session.motive,
        evolution: session.evolution,
        treatment: session.treatment,
        painLevel: parseInt(session.painLevel, 10)
      };
      
      if (!patient.clinicalHistory) {
        patient.clinicalHistory = [];
      }
      
      patient.clinicalHistory.push(newSession);
      // Sort sessions chronologically (latest first or oldest first? In globals.css we build timeline where latest is first or oldest first. Let's sort chronologically by date descending)
      patient.clinicalHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
      
    } else if (action === 'editSession') {
      // Edit a session
      if (!sessionId || !session) {
        return NextResponse.json({ error: 'ID de sesión y datos son necesarios.' }, { status: 400 });
      }
      
      const sessionIndex = patient.clinicalHistory.findIndex(s => s.id === sessionId);
      if (sessionIndex === -1) {
        return NextResponse.json({ error: 'Sesión no encontrada.' }, { status: 404 });
      }
      
      patient.clinicalHistory[sessionIndex] = {
        ...patient.clinicalHistory[sessionIndex],
        date: session.date || patient.clinicalHistory[sessionIndex].date,
        motive: session.motive,
        evolution: session.evolution,
        treatment: session.treatment,
        painLevel: parseInt(session.painLevel, 10)
      };
      
      patient.clinicalHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
      
    } else if (action === 'deleteSession') {
      // Delete a session
      if (!sessionId) {
        return NextResponse.json({ error: 'ID de sesión es requerido.' }, { status: 400 });
      }
      
      patient.clinicalHistory = patient.clinicalHistory.filter(s => s.id !== sessionId);
      
    } else {
      return NextResponse.json({ error: 'Acción no válida.' }, { status: 400 });
    }
    
    await writeDB(db);
    return NextResponse.json({ success: true, patient: db.patients[patientIndex] });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
