# 🏥 Sistema de Gestión de Turnos y Ficha Clínica - Lic. Paula Calvo

Guía completa de arquitectura, esquema de base de datos relacional, pasarela de pago con **Mercado Pago** y pasos de implementación para pasar el proyecto a producción.

---

## 📋 Tabla de Contenidos
1. [Arquitectura y Mejoras de Producción](#-arquitectura-y-mejoras-de-producción)
2. [Variables de Entorno (`.env.local`)](#-variables-de-entorno-envlocal)
3. [Esquema de Base de Datos (Prisma / PostgreSQL)](#-esquema-de-base-de-datos-prisma--postgresql)
4. [Flujo e Integración con Mercado Pago](#-flujo-e-integración-con-mercado-pago)
5. [Autenticación Segura para el Panel Admin](#-autenticación-segura-para-el-panel-admin)
6. [Pasos para la Implementación Técnico-Práctica](#-pasos-para-la-implementación-técnico-práctica)

---

## 🚀 Arquitectura y Mejoras de Producción

Para solucionar las limitaciones detectadas en el prototipo actual ([src/lib/db.js](file:///Users/ivnarnd/Dev/testingPau/src/lib/db.js)), se reemplaza el almacenamiento en `db.json` por **PostgreSQL + Prisma ORM** (o Supabase / Neon DB) y se implementan transacciones ACID para evitar sobre-reservas en horarios simultáneos.

---

## 🔑 Variables de Entorno (`.env.local`)

Crea un archivo `.env.local` en la raíz del proyecto con las siguientes llaves:

```env
# Base de Datos (PostgreSQL en Supabase / Neon / Render)
DATABASE_URL="postgresql://usuario:password@host:5432/base_datos?schema=public"

# Mercado Pago credentials (Modo Sandbox para pruebas / Producción)
MP_ACCESS_TOKEN="APP_USR-xxxxxx-xxxxxx-xxxxxx"
MP_PUBLIC_KEY="APP_USR-xxxxxx-xxxxxx-xxxxxx"

# Dominio público para Webhooks (Ej. Ngrok en dev o tu dominio en producción)
NEXT_PUBLIC_APP_URL="https://tu-dominio.com"

# Autenticación Admin (NextAuth / JWT)
NEXTAUTH_SECRET="tu_secreto_super_seguro_generado_con_openssl"
NEXTAUTH_URL="http://localhost:3000"
ADMIN_INITIAL_PASSWORD="$2b$10$hashed_password_here"
```

---

## 🗄️ Esquema de Base de Datos (Prisma / PostgreSQL)

Crea el archivo `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// Estados posibles de un Turno
enum AppointmentStatus {
  PENDING_PAYMENT // Esperando confirmación de pago en Mercado Pago
  CONFIRMED       // Pago aprobado o turno confirmado
  COMPLETED       // Sesión realizada por la profesional
  CANCELLED       // Cancelado por el paciente o admin
  EXPIRED         // Expiró el tiempo de reserva sin pagar
}

// Estados de un Pago
enum PaymentStatus {
  PENDING
  APPROVED
  REJECTED
  REFUNDED
}

model Patient {
  id              String           @id @default(uuid())
  name            String
  email           String           @unique
  phone           String           @unique
  birthdate       DateTime?
  occupation      String?
  antecedents     String?          @db.Text
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
  
  appointments    Appointment[]
  clinicalHistory ClinicalSession[]

  @@map("patients")
}

model Service {
  id          String        @id @default(uuid())
  name        String
  price       Decimal       @db.Decimal(10, 2)
  durationMin Int           @default(45)
  description String?       @db.Text
  active      Boolean       @default(true)
  
  appointments Appointment[]

  @@map("services")
}

model Appointment {
  id            String            @id @default(uuid())
  patientId     String
  serviceId     String
  date          DateTime          @db.Date
  time          String            // Ej. "10:30"
  notes         String?           @db.Text
  status        AppointmentStatus @default(PENDING_PAYMENT)
  createdAt     DateTime          @default(now())
  updatedAt     DateTime          @updatedAt

  patient       Patient           @relation(fields: [patientId], references: [id], onDelete: Cascade)
  service       Service           @relation(fields: [serviceId], references: [id])
  payment       Payment?

  @@unique([date, time]) // Garantiza por DB que no existan dos turnos confirmados en la misma fecha y hora
  @@map("appointments")
}

model ClinicalSession {
  id         String   @id @default(uuid())
  patientId  String
  date       DateTime @default(now())
  motive     String   @db.Text
  evolution  String   @db.Text
  treatment  String   @db.Text
  painLevel  Int      // Escala EVA 0 - 10
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  patient    Patient  @relation(fields: [patientId], references: [id], onDelete: Cascade)

  @@map("clinical_sessions")
}

model Payment {
  id                  String        @id @default(uuid())
  appointmentId       String        @unique
  mpPreferenceId      String?
  mpPaymentId         String?       @unique
  amount              Decimal       @db.Decimal(10, 2)
  status              PaymentStatus @default(PENDING)
  paymentMethod       String?
  createdAt           DateTime      @default(now())
  updatedAt           DateTime      @updatedAt

  appointment         Appointment   @relation(fields: [appointmentId], references: [id], onDelete: Cascade)

  @@map("payments")
}

model AdminUser {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String   // Hash bcrypt
  name      String
  createdAt DateTime @default(now())

  @@map("admin_users")
}
```

---

## 💳 Flujo e Integración con Mercado Pago

```
[Paciente en Frontend] 
       │ 1. Selecciona Tratamiento, Fecha/Hora y Completa Datos
       ▼
[POST /api/appointments/checkout]
       │ 2. Crea Registro en BD (Estado: PENDING_PAYMENT)
       │ 3. Genera la Preferencia en Mercado Pago (SDK Oficial)
       ▼
[Respuesta JSON con init_point] ──> Redirige a Checkout Pro de Mercado Pago
                                           │
                                           │ 4. Paciente Paga en Mercado Pago
                                           ▼
[Webhook /api/webhooks/mercadopago] <── Notificación IPN (payment.created)
       │ 5. Valida estado del pago con Mercado Pago API
       │ 6. Actualiza DB: PaymentStatus -> APPROVED y AppointmentStatus -> CONFIRMED
       ▼
[Pantalla de Éxito o Envio de Mail / WhatsApp de Confirmación]
```

### Código de la Ruta Checkout (`/api/appointments/checkout/route.js`):

```javascript
import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Preference } from 'mercadopago';
import { prisma } from '@/lib/prisma';

const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, phone, birthdate, serviceId, date, time, notes } = body;

    // 1. Verificar disponibilidad del slot
    const existing = await prisma.appointment.findFirst({
      where: {
        date: new Date(date),
        time,
        status: { in: ['CONFIRMED', 'PENDING_PAYMENT'] }
      }
    });

    if (existing) {
      return NextResponse.json({ error: 'El horario seleccionado ya no está disponible.' }, { status: 400 });
    }

    // 2. Buscar o crear el paciente
    const patient = await prisma.patient.upsert({
      where: { email },
      update: { name, phone },
      create: { name, email, phone, birthdate: birthdate ? new Date(birthdate) : null }
    });

    // 3. Obtener servicio y precio
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) {
      return NextResponse.json({ error: 'Servicio no encontrado.' }, { status: 404 });
    }

    // 4. Crear turno en estado PENDING_PAYMENT
    const appointment = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        serviceId: service.id,
        date: new Date(date),
        time,
        notes,
        status: 'PENDING_PAYMENT'
      }
    });

    // 5. Crear Preferencia de Mercado Pago
    const preference = new Preference(client);
    const result = await preference.create({
      body: {
        items: [
          {
            id: service.id,
            title: `Reserva de Turno: ${service.name}`,
            unit_price: Number(service.price),
            quantity: 1,
            currency_id: 'ARS'
          }
        ],
        payer: {
          name,
          email,
          phone: { number: phone }
        },
        external_reference: appointment.id,
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_APP_URL}/turnos/confirmacion?status=success&apptId=${appointment.id}`,
          failure: `${process.env.NEXT_PUBLIC_APP_URL}/turnos/confirmacion?status=failure`,
          pending: `${process.env.NEXT_PUBLIC_APP_URL}/turnos/confirmacion?status=pending`
        },
        auto_return: 'approved',
        notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`
      }
    });

    // 6. Guardar ID de preferencia de pago
    await prisma.payment.create({
      data: {
        appointmentId: appointment.id,
        mpPreferenceId: result.id,
        amount: service.price,
        status: 'PENDING'
      }
    });

    return NextResponse.json({ init_point: result.init_point, appointmentId: appointment.id });
  } catch (error) {
    console.error('Error en checkout:', error);
    return NextResponse.json({ error: 'Error al procesar la reserva.' }, { status: 500 });
  }
}
```

### Código del Webhook Mercado Pago (`/api/webhooks/mercadopago/route.js`):

```javascript
import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { prisma } from '@/lib/prisma';

const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });

export async function POST(request) {
  try {
    const url = new URL(request.url);
    const topic = url.searchParams.get('type') || url.searchParams.get('topic');
    const id = url.searchParams.get('data.id') || url.searchParams.get('id');

    if (topic === 'payment' && id) {
      const paymentInstance = new Payment(client);
      const paymentData = await paymentInstance.get({ id });

      const appointmentId = paymentData.external_reference;
      const status = paymentData.status; // 'approved', 'rejected', 'in_process', etc.

      if (status === 'approved') {
        // Actualizar estado del pago y confirmar el turno
        await prisma.$transaction([
          prisma.payment.update({
            where: { appointmentId },
            data: {
              mpPaymentId: String(paymentData.id),
              status: 'APPROVED',
              paymentMethod: paymentData.payment_method_id
            }
          }),
          prisma.appointment.update({
            where: { id: appointmentId },
            data: { status: 'CONFIRMED' }
          })
        ]);
      } else if (status === 'rejected' || status === 'cancelled') {
        await prisma.appointment.update({
          where: { id: appointmentId },
          data: { status: 'CANCELLED' }
        });
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

---

## 🔒 Autenticación Segura para el Panel Admin

Reemplaza la validación en [src/app/admin/page.js](file:///Users/ivnarnd/Dev/testingPau/src/app/admin/page.js) implementando **NextAuth.js**:

1. Instala `next-auth` y `@prisma/client`.
2. Crea `/src/app/api/auth/[...nextauth]/route.js` configurando `CredentialsProvider` con verificación de hash `bcrypt`.
3. Agrega un `middleware.js` en la raíz del proyecto para proteger automáticamente las rutas `/admin/dashboard`, `/admin/pacientes` y `/admin/turnos`.

---

## 🛠️ Pasos para la Implementación Técnico-Práctica

1. **Instalar Dependencias de Producción**:
   ```bash
   npm install @prisma/client mercadopago next-auth bcryptjs
   npm install -D prisma
   ```

2. **Inicializar Prisma**:
   ```bash
   npx prisma init
   ```
   *Copia el esquema brindado arriba en `prisma/schema.prisma` y corre:*
   ```bash
   npx prisma db push
   ```

3. **Reemplazar cliente `lib/db.js` por `lib/prisma.js`**:
   ```javascript
   import { PrismaClient } from '@prisma/client';

   const globalForPrisma = globalThis;
   export const prisma = globalForPrisma.prisma || new PrismaClient();

   if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
   ```

4. **Probar Mercado Pago en Modo Sandbox**:
   - Obtén las llaves de prueba en el panel de desarrolladores de Mercado Pago.
   - Usa tarjetas de prueba suministradas por Mercado Pago para validar el flujo completo.

5. **Despliegue a Producción (Vercel)**:
   - Configura las variables de entorno (`DATABASE_URL`, `MP_ACCESS_TOKEN`, `NEXT_PUBLIC_APP_URL`) en el dashboard de Vercel.
   - En tu cuenta de Mercado Pago, configura la URL de producción del Webhook (`https://tu-dominio.vercel.app/api/webhooks/mercadopago`).
