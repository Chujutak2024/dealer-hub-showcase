import {FilePlus2} from 'lucide-react';
import {CrmFormDrawer} from '../../../../../core/ui/forms/CrmFormDrawer.jsx';
import {CrmFormPage} from '../../../../../core/ui/forms/CrmFormLayout.jsx';

export function RegistroVentaSurface({drawer,busy,nestedOpen,onClose,children,...pageProps}){
  if(!drawer)return <CrmFormPage {...pageProps} onBack={onClose}>{children}</CrmFormPage>;
  return <CrmFormDrawer title="Registrar venta" icon={<FilePlus2 size={20} aria-hidden="true"/>}
    busy={busy} nestedOpen={nestedOpen} onClose={onClose} className="registrar-venta-page">
    {children}
  </CrmFormDrawer>;
}
