export const defaultTheme = {
  colors: {
    background: '#f8fafc',
    surface: '#ffffff',
    surfaceAlt: '#f1f5f9',
    border: '#e2e8f0',
    text: '#0f172a',
    mutedText: '#64748b',
    primary: '#0f172a',
    accent: '#2563eb',
    accentHover: '#1d4ed8',
    danger: '#dc2626',
    dangerBg: '#fef2f2',
    success: '#16a34a',
    successBg: '#f0fdf4',
    warning: '#d97706',
    warningBg: '#fffbeb',
  },
  radii: {
    sm: '6px',
    md: '8px',
    lg: '12px',
  },
} as const;

export type AppTheme = typeof defaultTheme;
