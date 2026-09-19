import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const auth = verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'No autorizado. Inicie sesión.' }, { status: 401 });
    }

    const { id } = await params;
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        clinicalHistory: {
          orderBy: { date: 'desc' }
        }
      }
    });
    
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
    const auth = verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'No autorizado. Inicie sesión.' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { action, patientData, session, sessionId } = body;
    
    const existingPatient = await prisma.patient.findUnique({ where: { id } });
    if (!existingPatient) {
      return NextResponse.json({ error: 'Paciente no encontrado.' }, { status: 404 });
    }
    
    if (action === 'updateInfo') {
      if (!patientData.name || !patientData.email || !patientData.phone) {
        return NextResponse.json({ error: 'Nombre, Email y Teléfono son obligatorios.' }, { status: 400 });
      }
      const updated = await prisma.patient.update({
        where: { id },
        data: {
          name: patientData.name,
          email: patientData.email.toLowerCase(),
          phone: patientData.phone,
          birthdate: patientData.birthdate || '',
          occupation: patientData.occupation || '',
          antecedents: patientData.antecedents || ''
        },
        include: { clinicalHistory: { orderBy: { date: 'desc' } } }
      });
      return NextResponse.json({ success: true, patient: updated });

    } else if (action === 'addSession') {
      if (!session.motive || !session.evolution || !session.treatment || session.painLevel === undefined) {
        return NextResponse.json({ error: 'Faltan campos obligatorios en la sesión.' }, { status: 400 });
      }
      
      await prisma.clinicalSession.create({
        data: {
          patientId: id,
          date: session.date || new Date().toISOString().split('T')[0],
          motive: session.motive,
          evolution: session.evolution,
          treatment: session.treatment,
          painLevel: parseInt(session.painLevel, 10)
        }
      });

      const updated = await prisma.patient.findUnique({
        where: { id },
        include: { clinicalHistory: { orderBy: { date: 'desc' } } }
      });

      return NextResponse.json({ success: true, patient: updated });
      
    } else if (action === 'editSession') {
      if (!sessionId || !session) {
        return NextResponse.json({ error: 'ID de sesión y datos son necesarios.' }, { status: 400 });
      }
      
      await prisma.clinicalSession.update({
        where: { id: sessionId },
        data: {
          date: session.date,
          motive: session.motive,
          evolution: session.evolution,
          treatment: session.treatment,
          painLevel: parseInt(session.painLevel, 10)
        }
      });

      const updated = await prisma.patient.findUnique({
        where: { id },
        include: { clinicalHistory: { orderBy: { date: 'desc' } } }
      });

      return NextResponse.json({ success: true, patient: updated });
      
    } else if (action === 'deleteSession') {
      if (!sessionId) {
        return NextResponse.json({ error: 'ID de sesión es requerido.' }, { status: 400 });
      }
      
      await prisma.clinicalSession.delete({
        where: { id: sessionId }
      });

      const updated = await prisma.patient.findUnique({
        where: { id },
        include: { clinicalHistory: { orderBy: { date: 'desc' } } }
      });

      return NextResponse.json({ success: true, patient: updated });
      
    } else {
      return NextResponse.json({ error: 'Acción no válida.' }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
