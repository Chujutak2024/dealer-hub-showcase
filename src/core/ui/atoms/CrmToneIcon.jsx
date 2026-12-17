export function CrmToneIcon({
  tone = 'info',
  shape = 'square',
  size = 'md',
  className = '',
  children,
  onClick,
  disabled,
  ...props
}) {
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      disabled={onClick ? disabled : undefined}
      onClick={onClick}
      data-tone={tone}
      data-shape={shape}
      data-size={size}
      className={`crm-tone-icon ${onClick ? 'is-interactive' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
}
