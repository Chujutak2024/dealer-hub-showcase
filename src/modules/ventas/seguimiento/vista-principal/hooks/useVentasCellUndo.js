import { useEffect, useRef, useState } from 'react';
import { ventasApi } from '../../../../../core/api/ventasApi.js';
import { isValidVersion } from '../../../domain/mappers.js';
import { inverseCellPatch } from '../domain/cellEditing.js';

const LIMIT = 10;
export function useVentasCellUndo({ identity, enabled, onNotice }) {
  const history = useRef([]), locked = useRef(false), current = useRef(null);
  const [pending,setPending] = useState(false);
  useEffect(()=>{ history.current=[]; },[identity]);

  async function undo() {
    const entry=history.current.at(-1);
    if (!entry || locked.current || !enabled) return;
    locked.current=true; setPending(true);
    onNotice({type:'loading',title:'Deshaciendo cambio…',description:`Orden ${entry.order}.`});
    try {
      // This is a real persisted PATCH, with the version returned by our last write.
      // Never fetch a new version to bypass someone else's changes.
      const updated=await ventasApi.actualizarVenta(entry.id,{...entry.inverse,version:entry.expectedVersion});
      history.current.pop();
      const previous=history.current.findLast(item=>item.id===entry.id);
      if (previous && previous.expectedVersion===entry.beforeVersion && isValidVersion(updated?.version)) {
        previous.expectedVersion=Number(updated.version);
      }
      onNotice({type:'success',title:'Cambio deshecho',description:`Se restauró el valor anterior de la orden ${entry.order}.`,
        ...(history.current.length?{actionLabel:'Deshacer otro',action:()=>current.current.undo()}:{} )});
    } catch(error) {
      const conflict=error?.status===409;
      onNotice({type:'error',title:conflict?'No se puede deshacer este cambio':'No se pudo deshacer',
        description:conflict?'La orden cambió después de tu edición. Actualiza la tabla para revisar su versión actual.':error?.message||'El cambio actual se conserva.',
        ...(!conflict?{action:()=>current.current.undo()}:{} )});
    } finally { locked.current=false; setPending(false); }
  }

  async function commit(id,patch,before) {
    if (locked.current) throw new Error('Espera a que termine el guardado actual.');
    locked.current=true; setPending(true);
    onNotice({type:'loading',title:'Guardando cambio…',description:`Orden ${before?.numeroOrden || ''}.`});
    try {
      const updated=await ventasApi.actualizarVenta(id,patch);
      const inverse=before && isValidVersion(updated?.version)?inverseCellPatch(before,patch,updated):null;
      if (inverse) {
        history.current=[...history.current,{id,order:before.numeroOrden,inverse,beforeVersion:Number(patch.version),expectedVersion:Number(updated.version)}].slice(-LIMIT);
      } else {
        // A non-reversible write is a boundary for earlier changes on this order.
        history.current=history.current.filter(item=>item.id!==id);
      }
      onNotice({type:'success',title:'Modificación guardada',description:inverse?'Puedes deshacerla con Ctrl+Z.':'Los datos de la orden se actualizaron.',
        ...(inverse?{actionLabel:'Deshacer',action:()=>current.current.undo()}:{} )});
      return updated;
    } catch(error) {
      onNotice({type:'error',title:'No se pudo guardar',description:error?.message||'Tu borrador se conserva.'});
      throw error;
    } finally { locked.current=false; setPending(false); }
  }
  useEffect(()=>{ current.current={undo}; });
  useEffect(()=>{
    function keyboard(event) {
      if (!enabled || event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
          !(event.ctrlKey||event.metaKey) || event.key.toLowerCase()!=='z') return;
      // Leave native text undo and modal editing alone.
      if (event.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="dialog"]') ||
          document.querySelector('.crm-inline-editor,[role="dialog"]:not([aria-hidden="true"])')) return;
      if (!history.current.length) return;
      event.preventDefault(); current.current.undo();
    }
    document.addEventListener('keydown',keyboard);
    return ()=>document.removeEventListener('keydown',keyboard);
  },[enabled]);
  return {commit,pending};
}
