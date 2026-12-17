import { useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastContext } from './toastContext.js';
import { CrmButton } from '../ui/atoms/CrmButton.jsx';
import { useTimedDismiss } from '../ui/feedback/useTimedDismiss.js';
function Toast({ toast, onClose }) {
  const timerEvents=useTimedDismiss(toast.id,toast.duration,()=>onClose(toast.id));
  const Icon=toast.type==='success'?CheckCircle2:toast.type==='error'?AlertCircle:Info;
  return <div className="crm-toast" data-tone={toast.type} role={toast.type==='error'?'alert':'status'} {...timerEvents}>
    <Icon size={18} aria-hidden="true"/><span>{toast.message}</span><CrmButton size="icon" variant="ghost" aria-label="Cerrar notificación" onClick={()=>onClose(toast.id)}><X size={16} aria-hidden="true"/></CrmButton>
  </div>;
}
export function ToastProvider({children}) {
  const [toasts,setToasts]=useState([]);
  const showToast=useCallback((message,type='info',duration=4000)=>setToasts(items=>[...items,{id:crypto.randomUUID(),message,type,duration}]),[]);
  const close=useCallback(id=>setToasts(items=>items.filter(item=>item.id!==id)),[]);
  return <ToastContext.Provider value={{showToast}}>{children}<div className="crm-toasts" role="region" aria-label="Notificaciones">{toasts.map(toast=><Toast key={toast.id} toast={toast} onClose={close}/>)}</div></ToastContext.Provider>;
}
