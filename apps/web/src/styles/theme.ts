export const defaultTheme = {
  colors: {
    background: '#f8fafc',
    surface: '#ffffff',
    border: '#e2e8f0',
    text: '#0f172a',
    mutedText: '#64748b',
    primary: '#0f172a',
    accent: '#2563eb',
    danger: '#dc2626',
    success: '#16a34a',
  },
  radii: {
    sm: '6px',
    md: '8px',
    lg: '12px',
  },
} as const;

export type AppTheme = typeof defaultTheme;
