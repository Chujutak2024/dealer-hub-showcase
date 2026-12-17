import { useState } from 'react';

export function CrmAvatar({ name = '', children, imageSrc, className = '', ...props }) {
  const [failedImage, setFailedImage] = useState(null);
  const initials=name.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
  return <span className={'crm-avatar '+className} {...props}>{imageSrc && imageSrc !== failedImage ? <img src={imageSrc} alt="" onError={() => setFailedImage(imageSrc)} /> : children || initials}</span>;
}
