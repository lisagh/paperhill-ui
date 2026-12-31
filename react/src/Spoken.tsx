/** Words for screen readers only. With `live`, they are read out when they change; keep it on the page, also while empty. */
export const Spoken = ({ children, live = false }: { children?: string; live?: boolean }) => <span className="ph-spoken" role={live ? 'status' : undefined}>{children}</span>;
