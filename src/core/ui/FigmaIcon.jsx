import imgChevronRight from '../assets/seguimiento/imgChevronRight.svg';
import imgChevronLeft from '../assets/seguimiento/imgChevronLeft.svg';
import imgChevron from '../assets/seguimiento/imgChevron.svg';
import imgGroup from '../assets/seguimiento/imgGroup.svg';
import imgSort from '../assets/seguimiento/imgSort.svg';
import imgFilter from '../assets/seguimiento/imgFilter.svg';
import imgUser from '../assets/seguimiento/imgUser.svg';
import imgCalendar from '../assets/seguimiento/imgCalendar.svg';
import imgSearch from '../assets/seguimiento/imgSearch.svg';
import imgFrame from '../assets/seguimiento/imgFrame.svg';
import imgFrame1 from '../assets/seguimiento/imgFrame1.svg';
import imgFrame2 from '../assets/seguimiento/imgFrame2.svg';
import imgFrame3 from '../assets/seguimiento/imgFrame3.svg';
import imgGrid from '../assets/seguimiento/imgGrid.svg';
import imgShoppingBag from '../assets/seguimiento/imgShoppingBag.svg';
import imgUsers from '../assets/seguimiento/imgUsers.svg';
import imgTruck from '../assets/seguimiento/imgTruck.svg';
import imgFrame4 from '../assets/seguimiento/imgFrame4.svg';
import imgFrame5 from '../assets/seguimiento/imgFrame5.svg';
import imgFrame6 from '../assets/seguimiento/imgFrame6.svg';
import imgFrame7 from '../assets/seguimiento/imgFrame7.svg';
import imgFrame8 from '../assets/seguimiento/imgFrame8.svg';
import imgType from '../assets/seguimiento/imgType.svg';
import imgLucideClipboardList from '../assets/seguimiento/imgLucideClipboardList.svg';
import imgType1 from '../assets/seguimiento/imgType1.svg';
import imgIconPendient from '../assets/seguimiento/imgIconPendient.svg';
import imgType2 from '../assets/seguimiento/imgType2.svg';
import imgIconDelivery from '../assets/seguimiento/imgIconDelivery.svg';
import imgType3 from '../assets/seguimiento/imgType3.svg';
import imgIconConfirm from '../assets/seguimiento/imgIconConfirm.svg';
import imgType4 from '../assets/seguimiento/imgType4.svg';
import imgIconCancelled from '../assets/seguimiento/imgIconCancelled.svg';
import imgStaffCredential from '../assets/seguimiento/imgStaffCredential.svg';

import { seguimientoComponentAssets } from './seguimientoComponentAssets.js';
import { seguimientoViewAssets } from './seguimientoViewAssets.js';
import { seguimientoDetailAssets } from './seguimientoDetailAssets.js';

const assets = {
  ...seguimientoComponentAssets,
  ...seguimientoViewAssets,
  ...seguimientoDetailAssets,
  next: { src: imgChevronRight, size: 12 },
  previous: { src: imgChevronLeft, size: 12 },
  chevron: { src: imgChevron, size: 12 },
  group: { src: imgGroup, size: 14 },
  sort: { src: imgSort, size: 14 },
  filter: { src: imgFilter, size: 14 },
  user: { src: imgUser, size: 14 },
  calendar: { src: imgCalendar, size: 14 },
  search: { src: imgSearch, size: 14 },
  teamEye: { src: imgFrame, size: 16 },
  checked: { src: imgFrame1, size: 10 },
  campaign: { src: imgFrame2, size: 16 },
  collapse: { src: imgFrame3, size: 16 },
  dashboard: { src: imgGrid, size: 16 },
  sales: { src: imgShoppingBag, size: 16 },
  clients: { src: imgUsers, size: 16 },
  operations: { src: imgTruck, size: 16 },
  team: { src: imgFrame4, size: 16 },
  staff: { src: imgStaffCredential, size: 16 },
  personal: { src: imgStaffCredential, size: 16 },
  finance: { src: imgFrame5, size: 16 },
  tracking: { src: imgFrame6, size: 16 },
  productivity: { src: imgFrame7, size: 16 },
  collections: { src: imgFrame8, size: 16 },
  createdCircle: { src: imgType, size: 60 },
  created: { src: imgLucideClipboardList, size: 36 },
  pendingCircle: { src: imgType1, size: 60 },
  pending: { src: imgIconPendient, size: 36 },
  deliveryCircle: { src: imgType2, size: 60 },
  delivery: { src: imgIconDelivery, size: 36 },
  activeCircle: { src: imgType3, size: 60 },
  active: { src: imgIconConfirm, size: 36 },
  cancelledCircle: { src: imgType4, size: 60 },
  cancelled: { src: imgIconCancelled, size: 36 },
};

// Preserve each exported SVG's native geometry from Figma.
export function FigmaIcon({ name, className = '', monochrome = false }) {
  const asset = assets[name];
  if (!asset) return null;
  if (monochrome) {
    return <span aria-hidden="true" className={`figma-icon crm-icon-monochrome ${className}`} data-figma-asset={name}
      style={{ width: asset.width || asset.size, height: asset.height || asset.size, maskImage: `url("${asset.src}")`, WebkitMaskImage: `url("${asset.src}")` }} />;
  }
  return <img src={asset.src} width={asset.width || asset.size} height={asset.height || asset.size} alt="" aria-hidden="true" className={`figma-icon ${className}`} data-figma-asset={name} />;
}
