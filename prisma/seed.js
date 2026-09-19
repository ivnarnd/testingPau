const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando la migración de db.json a la base de datos...');

  // 1. Crear usuario Administrador inicial
  const adminEmail = 'admin@paulacalvo.com';
  const hashedPassword = await bcrypt.hash('paula2026', 10);

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { password: hashedPassword },
    create: {
      email: adminEmail,
      name: 'Lic. Paula Calvo',
      password: hashedPassword,
    },
  });
  console.log('✅ Usuario Admin verificado/creado:', admin.email);

  // 2. Leer db.json si existe
  const dbJsonPath = path.join(process.cwd(), 'src/data/db.json');
  if (fs.existsSync(dbJsonPath)) {
    const rawData = fs.readFileSync(dbJsonPath, 'utf-8');
    const data = JSON.parse(rawData);

    // Migrar Pacientes e Historias Clínicas
    if (data.patients && Array.isArray(data.patients)) {
      for (const pat of data.patients) {
        let existing = await prisma.patient.findFirst({
          where: {
            OR: [
              { email: pat.email },
              { phone: pat.phone }
            ]
          }
        });

        if (!existing) {
          existing = await prisma.patient.create({
            data: {
              id: pat.id && pat.id.startsWith('pat_') ? pat.id : undefined,
              name: pat.name,
              email: pat.email,
              phone: pat.phone,
              birthdate: pat.birthdate || '',
              occupation: pat.occupation || '',
              antecedents: pat.antecedents || '',
            }
          });
          console.log(`👤 Paciente migrado: ${existing.name}`);
        }

        // Migrar sesiones clínicas asociadas
        if (pat.clinicalHistory && Array.isArray(pat.clinicalHistory)) {
          for (const ses of pat.clinicalHistory) {
            const sesExists = await prisma.clinicalSession.findUnique({
              where: { id: ses.id }
            }).catch(() => null);

            if (!sesExists) {
              await prisma.clinicalSession.create({
                data: {
                  id: ses.id && ses.id.startsWith('ses_') ? ses.id : undefined,
                  patientId: existing.id,
                  date: ses.date,
                  motive: ses.motive || '',
                  evolution: ses.evolution || '',
                  treatment: ses.treatment || '',
                  painLevel: Number(ses.painLevel) || 0,
                }
              });
            }
          }
        }
      }
    }

    // Migrar Turnos
    if (data.appointments && Array.isArray(data.appointments)) {
      for (const appt of data.appointments) {
        const apptExists = await prisma.appointment.findUnique({
          where: { id: appt.id }
        }).catch(() => null);

        if (!apptExists) {
          const matchingPatient = await prisma.patient.findFirst({
            where: {
              OR: [
                { email: appt.patientEmail },
                { phone: appt.patientPhone }
              ]
            }
          });

          await prisma.appointment.create({
            data: {
              id: appt.id && appt.id.startsWith('appt_') ? appt.id : undefined,
              patientId: matchingPatient ? matchingPatient.id : null,
              patientName: appt.patientName,
              patientEmail: appt.patientEmail,
              patientPhone: appt.patientPhone,
              service: appt.service,
              date: appt.date,
              time: appt.time,
              notes: appt.notes || '',
              status: appt.status || 'pendiente',
            }
          });
          console.log(`📅 Turno migrado: ${appt.date} ${appt.time} (${appt.patientName})`);
        }
      }
    }
  }

  console.log('🎉 Migración completada con éxito.');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
