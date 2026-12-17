import { useEffect, useState } from 'react';
import { CalendarCheck, ClipboardList, Ban } from 'lucide-react';
import requestJson from '../../../../core/api/httpClient.js';
import { CrmStatusChangeDialog } from '../../../../core/ui/overlays/CrmStatusChangeDialog.jsx';
import { hoyLima, validarFechaActivacion } from '../../domain/ventaTransicion.js';

export function VentaEstadoDialog({ venta, destino, onSave, onClose }) {
  const activation = destino === 'ACTIVO' || destino === 'ACTIVADA';
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(!activation);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [initialValues, setInitialValues] = useState(null);

  useEffect(() => {
    if (activation) return;
    const controller = new AbortController();
    Promise.all([
      requestJson(`/api/v1/catalogos/motivos-venta?estado=${destino}`, { signal: controller.signal }),
      venta.estadoVenta === destino ? requestJson(`/api/v1/ventas/${venta.id}/motivo`, { signal: controller.signal }) : null,
    ]).then(([items, current]) => {
      if (!controller.signal.aborted) {
        if (!Array.isArray(items)) throw Error('Catálogo inválido');
        setCatalog(items);
        if (current?.motivoCodigo && items.some(item => item.codigo === current.motivoCodigo)) {
          setInitialValues({
            code: current.motivoCodigo,
            detail: current.detalle || '',
            date: current.fechaReferencia || '',
            precision: current.precisionFecha || 'EXACTA',
          });
        }
        setLoading(false);
      }
    }).catch(() => {
      if (!controller.signal.aborted) {
        setLoadError('No se pudieron cargar los motivos.');
        setLoading(false);
      }
    });
    return () => controller.abort();
  }, [activation, destino, attempt, venta.id, venta.estadoVenta]);

  const title = activation
    ? 'Confirmar fecha de activación'
    : destino === 'CANCELADO'
    ? 'Motivo de cancelación'
    : 'Motivo de pendiente';

  const icon = activation
    ? <CalendarCheck size={18} />
    : destino === 'CANCELADO'
    ? <Ban size={18} />
    : <ClipboardList size={18} />;

  const statusTone = destino === 'CANCELADO'
    ? 'danger'
    : destino === 'PENDIENTE'
    ? 'pending'
    : 'success';

  return (
    <CrmStatusChangeDialog
      title={title}
      subtitle={'Orden ' + venta.numeroOrden}
      icon={icon}
      statusTone={statusTone}
      notice={activation ? 'Indica cuándo se activó realmente.' : 'El estado cambiará cuando guardes el motivo.'}
      mode={activation ? 'date-only' : 'reason'}
      options={catalog}
      loading={loading}
      loadError={loadError}
      onRetry={() => {
        setLoading(true);
        setLoadError('');
        setAttempt(value => value + 1);
      }}
      initialValues={initialValues}
      dateConfig={activation ? {
        label: 'Fecha real de activación',
        inlineCalendar: true,
        initialDate: hoyLima(),
        required: true,
      } : undefined}
      validateDate={activation ? validarFechaActivacion : undefined}
      onClose={onClose}
      onSubmit={async ({ code, reason, detail, comment, date, precision }) => {
        const transicion = activation
          ? { fechaActivacion: date }
          : {
              motivoCodigo: code,
              detalle: detail,
              fechaReferencia: date || null,
              tipoFecha: date ? reason?.tipoFecha : null,
              precisionFecha: date ? precision : null,
            };
        return await onSave({
          estadoVenta: destino,
          transicion,
          ...(comment ? { comentario: comment, observaciones: comment } : {}),
        });
      }}
    />
  );
}
