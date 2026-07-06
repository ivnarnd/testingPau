import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;
    
    if (!status || !['pendiente', 'realizado', 'cancelado'].includes(status)) {
      return NextResponse.json({ error: 'Estado no válido.' }, { status: 400 });
    }
    
    const db = await readDB();
    const apptIndex = db.appointments.findIndex(a => a.id === id);
    
    if (apptIndex === -1) {
      return NextResponse.json({ error: 'Turno no encontrado.' }, { status: 404 });
    }
    
    db.appointments[apptIndex].status = status;
    await writeDB(db);
    
    return NextResponse.json({ success: true, appointment: db.appointments[apptIndex] });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
