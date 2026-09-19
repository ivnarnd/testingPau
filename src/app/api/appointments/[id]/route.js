import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    const auth = verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'No autorizado. Inicie sesión.' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;
    
    if (!status || !['pendiente', 'realizado', 'cancelado'].includes(status)) {
      return NextResponse.json({ error: 'Estado no válido.' }, { status: 400 });
    }
    
    const existing = await prisma.appointment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Turno no encontrado.' }, { status: 404 });
    }
    
    const updated = await prisma.appointment.update({
      where: { id },
      data: { status }
    });
    
    return NextResponse.json({ success: true, appointment: updated });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
