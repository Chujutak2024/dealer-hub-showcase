import { CrmButton } from '../atoms/CrmButton.jsx';

export function CrmFilterError({ error, onRetry, retryLabel = 'Reintentar' }) {
  return <div className="crm-catalog-error crm-filter-error" role="alert"><p>{error}</p>{onRetry && <CrmButton onClick={onRetry}>{retryLabel}</CrmButton>}</div>;
}
