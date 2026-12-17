import { COLUMN_PRESETS } from '../../../../../core/ui/tables/columnPresentation.js';

const columnTypes = { creacion:'dateTime', asesor:'avatar', orden:'order', contacto:'phone', portar:'phone', plan:'plan', entrega:'date', cliente:'client' };
export const TODAS_LAS_COLUMNAS = [
  { id: 'creacion', label: 'Fecha Creada', width: 140, defaultVisible: true },
  { id: 'asesor', label: 'Asesor', width: 140, defaultVisible: true },
  { id: 'orden', label: 'N° de Orden', width: 150, defaultVisible: true },
  { id: 'dni', label: 'DNI', width: 100, defaultVisible: true },
  { id: 'estado', label: 'Estado', width: 135, defaultVisible: true },
  { id: 'comentario', label: 'Comentario', width: 180, defaultVisible: true },
  { id: 'contacto', label: 'N° Contacto', width: 110, defaultVisible: true },
  { id: 'portar', label: 'N° a Portar', width: 110, defaultVisible: true },
  { id: 'plan', label: 'Plan', width: 110, defaultVisible: true },
  { id: 'entrega', label: 'Fecha Entrega', width: 115, defaultVisible: true },
  { id: 'operador', label: 'Operador', width: 120, icon: 'Group1' },
  { id: 'cliente', label: 'Nombre del cliente', width: 180, icon: 'User' },
  { id: 'modalidad', label: 'Modalidad', width: 120, icon: 'Group' },
  { id: 'correo', label: 'Correo', width: 180, icon: 'User' },
  { id: 'departamento', label: 'Departamento', width: 130, icon: 'Group' },
  { id: 'provincia', label: 'Provincia', width: 130, icon: 'Group' },
  { id: 'distrito', label: 'Distrito', width: 140, icon: 'Group' },
  { id: 'direccion', label: 'Dirección', width: 220, icon: 'Group' },
  { id: 'referencia', label: 'Referencia', width: 200, icon: 'Group' },
  { id: 'franja', restSupported: false, label: 'Franja horaria', width: 160, icon: 'Calendar' },
  { id: 'observaciones', label: 'Observaciones', width: 200, icon: 'Group' },
  { id: 'lineaMigrada', label: 'Línea existente', width: 140, soloMigracion: true },
  { id: 'planAnterior', label: 'Plan actual', width: 180, soloMigracion: true },
  { id: 'planDestino', label: 'Plan destino', width: 180, soloMigracion: true },
  { id: 'fechaCambio', label: 'Fecha efectiva del cambio', width: 185, soloMigracion: true },
].map(column => ({ ...column, type:columnTypes[column.id], width:COLUMN_PRESETS[columnTypes[column.id]]?.default || column.width, align: ['creacion', 'entrega', 'asesor', 'dni', 'contacto', 'portar', 'estado', 'plan', 'operador', 'modalidad'].includes(column.id) ? 'center' : 'left' }));
export const COLUMNAS_PREDETERMINADAS = TODAS_LAS_COLUMNAS.filter(c => c.defaultVisible).map(c => c.id);
export const COLUMNAS_MIGRACION = ['creacion', 'asesor', 'orden', 'estado', 'lineaMigrada', 'planAnterior', 'planDestino', 'fechaCambio'];
export const COLUMNAS_SIN_ENTREGA = ['portar', 'plan', 'entrega', 'operador', 'departamento', 'provincia', 'distrito', 'direccion', 'referencia', 'franja'];
export const COLUMNAS_BUSQUEDA = [
  ['orden', 'N° de orden'], ['dni', 'DNI'], ['contacto', 'N° de contacto'], ['portar', 'N° a portar'],
  ['cliente', 'Nombre del cliente'], ['correo', 'Correo'], ['asesor', 'Asesor'], ['comentario', 'Comentario'],
  ['observaciones', 'Observaciones'], ['plan', 'Plan'], ['estado', 'Estado'], ['operador', 'Operador'],
  ['modalidad', 'Modalidad'], ['departamento', 'Departamento'], ['provincia', 'Provincia'], ['distrito', 'Distrito'],
  ['direccion', 'Dirección'], ['referencia', 'Referencia'], ['creacion', 'Fecha Creada'], ['entrega', 'Fecha de entrega'],
].map(([id, label]) => ({ id, label }));
