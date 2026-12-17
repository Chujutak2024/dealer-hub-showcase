export function CrmSkeleton({ width, height, circle = false, className = '' }) {
  return <span aria-hidden="true" className={`crm-skeleton ${circle ? 'is-circle' : ''} ${className}`} style={{ width, height }} />;
}
