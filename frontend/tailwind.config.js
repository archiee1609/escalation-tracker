/**
 * Design tokens for the Escalation Tracker.
 *
 * Design direction: a "service console" aesthetic — this is an internal
 * diagnostics tool for tracking hardware repair escalations, so the palette
 * borrows from technician-facing instrumentation (status LEDs, terminal
 * readouts) rather than a generic SaaS dashboard look.
 *
 * - Base: deep graphite/slate, not pure black — easier on the eyes for a
 *   tool staff will have open all day.
 * - Signal accent: amber (#F5A524) — the universal "attention/in-progress"
 *   indicator color on real hardware diagnostic panels, distinct from the
 *   red/green status colors reserved for resolved/breached states.
 * - Status colors map 1:1 to real states in the data (resolved, open,
 *   breached SLA) so color always carries meaning, never decoration.
 * - Monospace face for identifiers (case numbers, serials, work orders)
 *   because those are the values staff scan and compare, and a monospace
 *   grid makes digit misreads far less likely.
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Values come from CSS custom properties (defined in index.css for
        // dark, overridden under .light) so the light/dark toggle recolors
        // the whole app without every component needing dark: variants.
        console: {
          950: 'rgb(var(--console-950) / <alpha-value>)',
          900: 'rgb(var(--console-900) / <alpha-value>)',
          800: 'rgb(var(--console-800) / <alpha-value>)',
          700: 'rgb(var(--console-700) / <alpha-value>)',
          600: 'rgb(var(--console-600) / <alpha-value>)',
          500: 'rgb(var(--console-500) / <alpha-value>)',
          400: 'rgb(var(--console-400) / <alpha-value>)',
          300: 'rgb(var(--console-300) / <alpha-value>)',
          100: 'rgb(var(--console-100) / <alpha-value>)',
          50: 'rgb(var(--console-50) / <alpha-value>)',
        },
        signal: {
          amber: '#F5A524',
          amberDark: '#B87A12',
          green: '#2FBF71',
          red: '#E5484D',
          teal: '#2DD4BF',
        },
      },
      fontFamily: {
        display: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 40px -20px rgba(0,0,0,0.55)',
        focus: '0 0 0 3px rgba(245,165,36,0.35)',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
