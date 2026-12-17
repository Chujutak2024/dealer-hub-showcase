import '../../theme/status-fill.css';

/** Full-cell status shared by working tables; labels and colours belong to the domain. */
export function CrmStatusFill({children,background='var(--crm-status-neutral-bg)',color='var(--crm-ink)',className='',onClick,style,...props}) {
  const Tag=onClick?'button':'span';
  return <Tag {...props} type={onClick?'button':undefined} onClick={onClick} className={`crm-status-fill ${className}`} style={{backgroundColor:background,color,...style}}>{children}</Tag>;
}
