import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

export async function GET() {
  try {
    const db = await readDB();
    // Sort alphabetically by name
    const sorted = [...db.patients].sort((a, b) => a.name.localeCompare(b.name));
    return NextResponse.json(sorted);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, phone, birthdate, occupation, antecedents } = body;
    
    if (!name || !email || !phone) {
      return NextResponse.json({ error: 'Faltan campos obligatorios (Nombre, Email, Teléfono)' }, { status: 400 });
    }
    
    const db = await readDB();
    
    // Check duplicates
    const exists = db.patients.some(
      p => p.email.toLowerCase() === email.toLowerCase() || p.phone === phone
    );
    if (exists) {
      return NextResponse.json({ error: 'Ya existe un paciente con este correo electrónico o teléfono.' }, { status: 400 });
    }
    
    const newPatient = {
      id: `pat_${Date.now()}`,
      name,
      email,
      phone,
      birthdate: birthdate || '',
      occupation: occupation || '',
      antecedents: antecedents || '',
      clinicalHistory: []
    };
    
    db.patients.push(newPatient);
    await writeDB(db);
    
    return NextResponse.json({ success: true, patient: newPatient }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
