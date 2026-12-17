// Repeated screen/tab changes are immediate. Panels own their own entrance motion.
export function CrmPageTransition({ children, className = '' }) { return <div className={'crm-page-transition '+className}>{children}</div>; }
