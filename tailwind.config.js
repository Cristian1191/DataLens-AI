/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--background) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        'surface-muted': 'rgb(var(--surface-muted) / <alpha-value>)',
        console: 'rgb(var(--console) / <alpha-value>)',
        foreground: 'rgb(var(--foreground) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        border: 'rgb(var(--border) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        'primary-foreground': 'rgb(var(--primary-foreground) / <alpha-value>)',
        'accent-violet': 'rgb(var(--accent-violet) / <alpha-value>)',
        // Legacy tokens preserved so untouched components remain valid
        'sidebar-bg': '#191919',
        'canvas-bg': '#232323',
        'agent-panel-bg': '#1E1E1E',
        'query-box-bg': '#2E2E2E',
        'pill-bg': '#363636',
        'pill-hover': '#424242',
        'border-subtle': '#3D3D3D',
        'primary-blue': '#0F74DE',
        'primary-blue-hover': '#1A84F2',
        'brand-teal': '#14B8A6',
        'text-main': '#F3F4F6',
        'text-secondary': '#9CA3AF',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['Geist Mono', 'JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.04)',
      },
    },
  },
  plugins: [],
}
