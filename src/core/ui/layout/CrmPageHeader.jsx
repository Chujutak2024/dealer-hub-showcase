import '../../theme/page-header.css';

/** All page titles, tabs and filters stay together above scrolling content. */
export function CrmPinnedHeader({children,className='',...props}) {
  return <header {...props} className={`crm-pinned-header ${className}`}>{children}</header>;
}

/** Modules provide controls and callbacks; header geometry belongs to core/ui. */
export function CrmPageToolbar({children,actions,label='Filtros y acciones'}) {
  return <div className="crm-page-toolbar" role="group" aria-label={label}>
    {children&&<div className="crm-page-toolbar-filters">{children}</div>}
    {actions&&<div className="crm-page-toolbar-actions">{actions}</div>}
  </div>;
}

export function CrmPageHeader({title,description,titleActions,headingCenter,tabs,filters,actions,toolbar,className=''}) {
  const hasToolbar=Boolean(toolbar||filters||actions);
  return <CrmPinnedHeader className={`crm-page-header ${className}`} data-toolbar={hasToolbar||undefined}>
    <div className="crm-page-header-heading" data-centered={headingCenter?true:undefined}><div className="crm-page-header-copy"><h1>{title}</h1>{description&&<p>{description}</p>}</div>{headingCenter?<><div className="crm-page-header-center">{headingCenter}</div><div className="crm-page-header-title-actions">{titleActions}</div></>:titleActions}</div>
    {tabs}
    {toolbar||(hasToolbar&&<CrmPageToolbar actions={actions}>{filters}</CrmPageToolbar>)}
  </CrmPinnedHeader>;
}
