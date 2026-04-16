import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const ACCENT_COLORS = {
  green:  { primary: '#16a34a', ring: 'rgba(22,163,74,0.18)',  tab: 'bg-green-600',  text: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-500' },
  orange: { primary: '#ea580c', ring: 'rgba(234,88,12,0.18)',  tab: 'bg-orange-500', text: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-500' },
  blue:   { primary: '#2563eb', ring: 'rgba(37,99,235,0.18)',  tab: 'bg-blue-600',   text: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-500' },
  purple: { primary: '#7c3aed', ring: 'rgba(124,58,237,0.18)', tab: 'bg-purple-600', text: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-500' },
  teal:   { primary: '#0d9488', ring: 'rgba(13,148,136,0.18)', tab: 'bg-teal-600',   text: 'text-teal-600',   bg: 'bg-teal-50',   border: 'border-teal-500' },
};

export const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(() => {
    const s = localStorage.getItem('agri_dark');
    return s !== null ? s === 'true' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [accent, setAccent] = useState(() => localStorage.getItem('agri_accent') || 'green');
  const [compact, setCompact] = useState(() => localStorage.getItem('agri_compact') === 'true');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('agri_dark', dark);
  }, [dark]);

  useEffect(() => { localStorage.setItem('agri_accent', accent); }, [accent]);
  useEffect(() => { localStorage.setItem('agri_compact', compact); }, [compact]);

  return (
    <ThemeContext.Provider value={{
      dark, toggleDark: () => setDark(p => !p),
      accent, setAccent,
      colors: ACCENT_COLORS[accent] || ACCENT_COLORS.green,
      compact, toggleCompact: () => setCompact(p => !p),
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme outside ThemeProvider');
  return ctx;
};
