import { estadoId } from './seguimientoModel.js';
export const VENTA_STATUS = {
      CREADA: { id: 'CREADA', label: 'Orden Creada', bg: 'var(--crm-status-info-bg)', text: 'var(--crm-status-ink)', border: 'transparent' },
      PENDIENTE: {
        id: 'PENDIENTE',
        label: 'Pendiente',
        bg: 'var(--crm-status-neutral-bg)',
        text: 'var(--crm-muted)',
        border: 'transparent',
      },
      EN_CAMINO: {
        id: 'EN_CAMINO',
        label: 'En Camino',
        bg: 'var(--crm-status-warning-bg)',
        text: 'var(--crm-status-on-bright)',
        border: 'transparent',
      },
      ACTIVADA: {
        id: 'ACTIVADA',
        label: 'Activada',
        bg: 'var(--crm-status-success-bg)',
        text: 'var(--crm-status-on-bright)',
        border: 'transparent',
      },
      CANCELADA: {
        id: 'CANCELADA',
        label: 'Cancelada',
        bg: 'var(--crm-status-danger-bg)',
        text: 'var(--crm-status-ink)',
        border: 'transparent',
      },
    };
export function getEstadoStyle(estado) { const id=estadoId(estado); return VENTA_STATUS[id] ?? {id:null,label:estado||'Sin estado',bg:'#F0F2F5',text:'#676879',border:'transparent'}; }
