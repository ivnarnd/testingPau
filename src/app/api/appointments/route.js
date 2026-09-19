import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const appointments = await prisma.appointment.findMany({
      orderBy: [
        { date: 'desc' },
        { time: 'desc' }
      ]
    });
    return NextResponse.json(appointments);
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
    
    // Verificar si el horario seleccionado ya está reservado (y no está cancelado)
    const slotTaken = await prisma.appointment.findFirst({
      where: {
        date,
        time,
        status: { not: 'cancelado' }
      }
    });

    if (slotTaken) {
      return NextResponse.json({ error: 'El horario seleccionado ya está reservado.' }, { status: 400 });
    }
    
    // Buscar si el paciente ya existe por email o teléfono
    let patient = await prisma.patient.findFirst({
      where: {
        OR: [
          { email: patientEmail.toLowerCase() },
          { phone: patientPhone }
        ]
      }
    });
    
    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          name: patientName,
          email: patientEmail.toLowerCase(),
          phone: patientPhone,
          birthdate: birthdate || '',
          occupation: '',
          antecedents: ''
        }
      });
    }

    // Crear el turno
    const newAppt = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        patientName,
        patientEmail,
        patientPhone,
        service,
        date,
        time,
        notes: notes || '',
        status: 'pendiente'
      }
    });
    
    return NextResponse.json({ success: true, appointment: newAppt }, { status: 201 });
  } catch (error) {
    console.error('Error al crear el turno:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
