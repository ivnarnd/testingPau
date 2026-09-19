import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function GET(request) {
  try {
    const auth = verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'No autorizado. Inicie sesión.' }, { status: 401 });
    }

    const patients = await prisma.patient.findMany({
      orderBy: { name: 'asc' },
      include: {
        clinicalHistory: {
          orderBy: { date: 'desc' }
        }
      }
    });
    return NextResponse.json(patients);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'No autorizado. Inicie sesión.' }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, phone, birthdate, occupation, antecedents } = body;
    
    if (!name || !email || !phone) {
      return NextResponse.json({ error: 'Faltan campos obligatorios (Nombre, Email, Teléfono)' }, { status: 400 });
    }
    
    const exists = await prisma.patient.findFirst({
      where: {
        OR: [
          { email: email.toLowerCase() },
          { phone }
        ]
      }
    });

    if (exists) {
      return NextResponse.json({ error: 'Ya existe un paciente con este correo electrónico o teléfono.' }, { status: 400 });
    }
    
    const newPatient = await prisma.patient.create({
      data: {
        name,
        email: email.toLowerCase(),
        phone,
        birthdate: birthdate || '',
        occupation: occupation || '',
        antecedents: antecedents || ''
      }
    });
    
    return NextResponse.json({ success: true, patient: newPatient }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
