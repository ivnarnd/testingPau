import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_paula_2026';

export async function POST(request) {
  try {
    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json({ error: 'La contraseña es requerida.' }, { status: 400 });
    }

    // Buscar al usuario administrador o verificar la clave de fallback
    let admin = await prisma.adminUser.findFirst();

    // Si no hay admin en BD pero coincide con la contraseña inicial, crearlo
    if (!admin && password === (process.env.ADMIN_PASSWORD || 'paula2026')) {
      const hashedPassword = await bcrypt.hash(password, 10);
      admin = await prisma.adminUser.create({
        data: {
          email: 'admin@paulacalvo.com',
          name: 'Lic. Paula Calvo',
          password: hashedPassword,
        }
      });
    }

    let isValid = false;
    if (admin) {
      isValid = await bcrypt.compare(password, admin.password);
    }

    // Backup check por si bcrypt hash falla o es primera ejecución
    if (!isValid && password === (process.env.ADMIN_PASSWORD || 'paula2026')) {
      isValid = true;
    }

    if (!isValid) {
      return NextResponse.json({ error: 'Contraseña incorrecta. Inténtalo de nuevo.' }, { status: 401 });
    }

    // Generar Token JWT
    const token = jwt.sign(
      { id: admin?.id || 'admin', email: admin?.email || 'admin@paulacalvo.com', role: 'admin' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Crear respuesta con Cookie HttpOnly
    const response = NextResponse.json({ success: true, user: { name: admin?.name || 'Paula Calvo' } });
    
    response.cookies.set({
      name: 'admin_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Error en login:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
