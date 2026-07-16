// Shared constants for the sidebar. The marker attribute applied to
// <aside data-sidebar> is consumed both by Sidebar.jsx (to set it) and
// by SidebarPopover.jsx (to find it via querySelector for the
// outside-click exclusion). Centralising the literal here keeps the
// two files from drifting out of sync.

export const SIDEBAR_DATA_ATTR = 'data-sidebar'
