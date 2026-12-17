import { Component } from 'react';
import { CrmButton } from '../core/ui/atoms/CrmButton.jsx';
import { CrmTableState } from '../core/ui/tables/CrmTableState.jsx';
import { isChunkLoadFailure } from '../core/errors/chunkLoadFailure.js';

export class AppErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const moduleFailure = isChunkLoadFailure(error);
    return <main className="min-h-screen grid place-items-center p-6">
      <CrmTableState contained kind="error"
        title={moduleFailure ? 'No se pudo cargar la pantalla' : 'No pudimos mostrar esta pantalla'}
        actions={<CrmButton primary onClick={() => window.location.reload()}>Recargar aplicación</CrmButton>}>
        {moduleFailure ? 'La aplicación puede haberse actualizado o la conexión se interrumpió. Recarga para obtener la versión disponible.' : 'Recarga para volver a abrir la aplicación. Si el error continúa, informa qué pantalla estabas abriendo.'}
        {' Los cambios que no hayas guardado pueden perderse al recargar.'}
      </CrmTableState>
    </main>;
  }
}
