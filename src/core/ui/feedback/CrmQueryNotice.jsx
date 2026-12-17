import { useState } from 'react';
import { CrmNotice } from './CrmNotice.jsx';

function RefreshNotice({title}) {
  const [dismissed,setDismissed]=useState(false);
  // Dismissal lasts for this refresh only. Requests/results never depend on it.
  return dismissed ? null : <CrmNotice className="crm-refresh-toast" notice={{type:'loading',title}} onClose={()=>setDismissed(true)}/>;
}

/** One notification slot: explicit save/error feedback takes priority over refetches. */
export function CrmQueryNotice({notice,onClose,refreshing=false,refreshTitle='Actualizando…'}) {
  if (notice) return <CrmNotice notice={notice} onClose={onClose}/>;
  return refreshing ? <RefreshNotice title={refreshTitle}/> : null;
}
