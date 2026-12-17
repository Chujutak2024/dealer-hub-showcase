// Fictitious in-memory seed data for the Dealer Hub public showcase (Portabilidad only).
// All names, document numbers, phone numbers, addresses and emails are synthetic.

export const ASESORES_MOCK = [
  { id: 'asesor-1', nombre: 'Valeria Soto', equipoId: 'eq-norte', equipo: 'Equipo Norte', jornada: 'Full-time', avatar: 'VS', color: '#0073EA' },
  { id: 'asesor-2', nombre: 'Mateo Paredes', equipoId: 'eq-norte', equipo: 'Equipo Norte', jornada: 'Part-time', avatar: 'MP', color: '#00C875' },
  { id: 'asesor-3', nombre: 'Camila Ríos', equipoId: 'eq-sur', equipo: 'Equipo Sur', jornada: 'Full-time', avatar: 'CR', color: '#FDAB3D' },
  { id: 'asesor-4', nombre: 'Diego Morales', equipoId: 'eq-sur', equipo: 'Equipo Sur', jornada: 'Part-time', avatar: 'DM', color: '#9B51E0' },
  { id: 'asesor-5', nombre: 'Lucía Fernández', equipoId: 'eq-centro', equipo: 'Equipo Centro', jornada: 'Full-time', avatar: 'LF', color: '#E2445C' },
  { id: 'asesor-6', nombre: 'Andrés Salazar', equipoId: 'eq-centro', equipo: 'Equipo Centro', jornada: 'Part-time', avatar: 'AS', color: '#0284C7' },
];

export const PLANES_MOCK = [
  { id: 'plan-1', nombre: 'Ilimitado 39.90', precioMensual: 39.90 },
  { id: 'plan-2', nombre: 'Ilimitado 49.90 · 5G', precioMensual: 49.90 },
  { id: 'plan-3', nombre: 'Ilimitado 55.90', precioMensual: 55.90 },
  { id: 'plan-4', nombre: 'Ilimitado 69.90', precioMensual: 69.90 },
  { id: 'plan-5', nombre: 'Ilimitado 79.90', precioMensual: 79.90 },
  { id: 'plan-6', nombre: 'Ilimitado 105.90', precioMensual: 105.90 },
];

export const UBIGEO_MOCK = [
  { ubigeo: '150122', departamento: 'LIMA', provincia: 'LIMA', distrito: 'MIRAFLORES' },
  { ubigeo: '150131', departamento: 'LIMA', provincia: 'LIMA', distrito: 'SAN ISIDRO' },
  { ubigeo: '150140', departamento: 'LIMA', provincia: 'LIMA', distrito: 'SURCO' },
  { ubigeo: '150130', departamento: 'LIMA', provincia: 'LIMA', distrito: 'SAN BORJA' },
  { ubigeo: '150114', departamento: 'LIMA', provincia: 'LIMA', distrito: 'LA MOLINA' },
  { ubigeo: '150117', departamento: 'LIMA', provincia: 'LIMA', distrito: 'LOS OLIVOS' },
  { ubigeo: '150137', departamento: 'LIMA', provincia: 'LIMA', distrito: 'SANTA ANITA' },
  { ubigeo: '070102', departamento: 'CALLAO', provincia: 'CALLAO', distrito: 'BELLAVISTA' },
  { ubigeo: '040101', departamento: 'AREQUIPA', provincia: 'AREQUIPA', distrito: 'AREQUIPA' },
];

const CLIENTES_DEMO = [
  'Sofía Mendoza Castro', 'Javier Quispe Ramos', 'Paula Herrera Vega', 'Renato Delgado Cruz',
  'Elena Navarro Silva', 'Martín Cárdenas León', 'Daniela Romero Ortiz', 'Gabriel Lozano Peña',
  'Natalia Campos Flores', 'Sebastián Vargas Ruiz', 'Andrea Chávez Molina', 'Rodrigo Aguilar Díaz',
  'Mariana Torres Reyes', 'Fernando Guzmán Pardo', 'Claudia Espinoza Luna', 'Ignacio Benítez Mora',
  'Verónica Palacios Soto', 'Héctor Villanueva Paz', 'Patricia Cabrera Ríos', 'Eduardo Cornejo Vidal',
  'Lorena Sandoval Mejía', 'Óscar Montoya Núñez', 'Beatriz Fuentes Lara', 'Raúl Cisneros Tapia',
];

const ESTADOS_SEMILLA = [
  'ACTIVO', 'ACTIVO', 'ACTIVO', 'ACTIVO', 'ACTIVO', 'ACTIVO', 'ACTIVO', 'ACTIVO', 'ACTIVO',
  'ENVIADO', 'ENVIADO', 'ENVIADO', 'ENVIADO', 'ENVIADO', 'ENVIADO',
  'PENDIENTE', 'PENDIENTE', 'PENDIENTE', 'PENDIENTE',
  'CREADA', 'CREADA', 'CREADA',
  'CANCELADO', 'CANCELADO',
];

const OPERADORES = ['NOVA', 'ANDINA', 'PACIFICA', 'ORBITA'];
const MODALIDADES = ['POSTPAGO', 'POSTPAGO', 'CONTROL', 'PREPAGO'];
const COMENTARIOS = {
  CREADA: 'Orden registrada, pendiente de validación comercial.',
  PENDIENTE: 'Esperando confirmación de horario de entrega con el cliente.',
  ENVIADO: 'Motorizado asignado en ruta hacia el distrito.',
  ACTIVO: 'Portabilidad completada y línea activa.',
  CANCELADO: 'Cliente solicitó reprogramación fuera de ventana.',
};

function currentLimaYearMonth() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return { year: Number(map.year), month: Number(map.month), day: Number(map.day) };
  } catch {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }
}

const pad2 = n => String(n).padStart(2, '0');

export function generarOrdenesSemilla() {
  const { year, month, day } = currentLimaYearMonth();
  const maxDay = Math.max(1, Math.min(day, 28));

  return CLIENTES_DEMO.map((clienteNombre, idx) => {
    const asesor = ASESORES_MOCK[idx % ASESORES_MOCK.length];
    const plan = PLANES_MOCK[idx % PLANES_MOCK.length];
    const ubigeo = UBIGEO_MOCK[idx % UBIGEO_MOCK.length];
    const estadoVenta = ESTADOS_SEMILLA[idx % ESTADOS_SEMILLA.length];
    const operadorCedente = OPERADORES[idx % OPERADORES.length];
    const modalidad = MODALIDADES[idx % MODALIDADES.length];
    const d = Math.max(1, maxDay - (idx % Math.min(maxDay, 12)));
    const isoDate = `${year}-${pad2(month)}-${pad2(d)}`;
    const dmy = `${pad2(d)}/${pad2(month)}/${year}`;
    const hour = `${pad2(9 + (idx % 9))}:${pad2((idx * 7) % 60)}:00`;
    const orderNum = `202600${String(1001 + idx)}`;
    const phone = `90000${String(1001 + idx)}`;
    const slug = clienteNombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).slice(0, 2).join('.');

    return {
      id: `demo-ord-${idx + 1}`,
      numeroOrden: orderNum,
      numeroOrdenDisplay: orderNum,
      version: 1,
      clienteNombre,
      clienteTipoDocumento: 'DNI',
      clienteNumeroDocumento: `0000${String(1100 + idx)}`,
      clienteTelefono: phone,
      clienteCorreo: `${slug}@example.com`,
      tipoOperacion: 'PORTABILIDAD',
      operacion: 'PORTABILIDAD',
      formaRegistro: 'MANUAL',
      asesorId: asesor.id,
      asesorNombre: asesor.nombre,
      asesorEquipo: asesor.equipo,
      equipoId: asesor.equipoId,
      modalidad,
      planId: plan.id,
      nombrePlan: plan.nombre,
      precioPlan: plan.precioMensual,
      operadorCedente,
      telefonoPortar: phone,
      estadoVenta,
      departamento: ubigeo.departamento,
      provincia: ubigeo.provincia,
      distrito: ubigeo.distrito,
      direccionEntrega: `Av. Demo ${100 + idx * 15} · Of. ${200 + idx}`,
      referenciaEntrega: 'Referencia de ejemplo',
      tipoEntrega: idx % 4 === 0 ? 'RECOJO' : 'DELIVERY',
      fechaEntrega: isoDate,
      horaEntrega: '14:00:00',
      fechaCreacion: isoDate,
      horaCreacion: hour,
      fechaCreacionDisplay: dmy,
      fechaActivacion: estadoVenta === 'ACTIVO' ? isoDate : null,
      comentario: COMENTARIOS[estadoVenta],
      pagoConfirmadoManual: estadoVenta === 'ACTIVO' && idx % 2 === 0,
      estadoCobranzaPrimerPago: estadoVenta === 'ACTIVO' ? 'PAGADO' : 'PENDIENTE_PRIMER_PAGO',
      actividad: [
        {
          id: `act-${idx + 1}-1`,
          fecha: `${isoDate}T${hour}`,
          usuario: asesor.nombre,
          accion: 'CREACION',
          descripcion: `Orden de portabilidad ${orderNum} registrada en el showcase.`,
        },
      ],
    };
  });
}
