import { useState, useRef, useEffect, useCallback, createContext, useContext } from 'react';
import { Search, ChevronDown, X, Check, AlertCircle, Info, CheckCircle, AlertTriangle, ChevronLeft, ChevronRight, Eye, EyeOff, Upload, Loader2, ArrowUp, ArrowDown, Star, Copy, ExternalLink, Maximize2, Minimize2, GripVertical, RefreshCw, Filter, SlidersHorizontal, ZoomIn, ZoomOut } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

// ── Theme CSS vars assumed: --c-bg, --c-surface, --c-border, --c-text, --c-muted

// ── Badge ─────────────────────────────────────────────────────────
const badgeClasses = {
  green:  'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  red:    'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  amber:  'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  blue:   'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  gray:   'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  orange: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
  purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
  teal:   'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400',
  pink:   'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-400',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400',
  cyan:   'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-400',
  lime:   'bg-lime-100 text-lime-700 dark:bg-lime-900/40 dark:text-lime-400',
};
export function Badge({ color = 'gray', children, dot = false, size = 'sm', className = '', pulse = false }) {
  const sz = size === 'xs' ? 'text-[9px] px-1.5 py-0.5' : size === 'lg' ? 'text-sm px-3 py-1' : 'text-[10px] px-2 py-0.5';
  return (
    <span className={`inline-flex items-center gap-1 font-semibold rounded-full ${sz} ${badgeClasses[color] || badgeClasses.gray} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${pulse ? 'animate-pulse' : ''} ${color === 'green' ? 'bg-green-500' : color === 'red' ? 'bg-red-500' : color === 'amber' ? 'bg-amber-500' : color === 'blue' ? 'bg-blue-500' : 'bg-gray-400'}`} />}
      {children}
    </span>
  );
}

// ── Button ────────────────────────────────────────────────────────
export function Button({ variant = 'primary', size = 'md', children, icon, iconRight, loading, disabled, className = '', onClick, type = 'button', fullWidth = false, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 select-none focus:outline-none focus:ring-2 focus:ring-offset-1';
  const variants = {
    primary:   'bg-green-600 text-white hover:bg-green-700 active:bg-green-800 focus:ring-green-500 shadow-sm hover:shadow-md',
    secondary: 'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))] border border-[rgb(var(--c-border))] hover:border-green-300 hover:text-green-600 focus:ring-green-400',
    danger:    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus:ring-red-500 shadow-sm',
    ghost:     'text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] focus:ring-gray-400',
    success:   'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500 shadow-sm',
    warning:   'bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-400 shadow-sm',
    outline:   'border-2 border-green-600 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 focus:ring-green-500',
    gradient:  'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-md hover:shadow-lg',
    link:      'text-green-600 hover:text-green-700 hover:underline focus:ring-green-400 p-0',
  };
  const sizes = { xs: 'text-[10px] px-2.5 py-1.5', sm: 'text-xs px-3 py-2', md: 'text-sm px-4 py-2.5', lg: 'text-base px-6 py-3', xl: 'text-lg px-8 py-4' };
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} {...props}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${(disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''} ${fullWidth ? 'w-full' : ''} ${className}`}>
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> : icon ? <span className="shrink-0">{icon}</span> : null}
      {children}
      {iconRight && !loading && <span className="shrink-0">{iconRight}</span>}
    </button>
  );
}

// ── Input ─────────────────────────────────────────────────────────
export function Input({ prefix, suffix, error, hint, className = '', type, clearable, onClear, ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (show ? 'text' : 'password') : type;
  const base = `w-full bg-[rgb(var(--c-bg))] border rounded-xl px-3.5 py-2.5 text-sm text-[rgb(var(--c-text))] placeholder-[rgb(var(--c-muted))] transition focus:outline-none focus:ring-2 ${error ? 'border-red-400 focus:ring-red-300 focus:border-red-400' : 'border-[rgb(var(--c-border))] focus:border-green-400 focus:ring-green-200 dark:focus:ring-green-900'}`;
  return (
    <div className="relative">
      {prefix && <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] text-sm pointer-events-none select-none">{prefix}</div>}
      <input type={inputType} className={`${base} ${prefix ? 'pl-9' : ''} ${(suffix || isPassword || clearable) ? 'pr-10' : ''} ${className}`} {...props} />
      {isPassword && (
        <button type="button" tabIndex={-1} onClick={() => setShow(!show)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition">
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}
      {clearable && props.value && !isPassword && (
        <button type="button" tabIndex={-1} onClick={onClear}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] hover:text-red-500 transition">
          <X className="w-3.5 h-3.5" />
        </button>
      )}
      {suffix && !isPassword && !clearable && <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] text-xs pointer-events-none select-none">{suffix}</div>}
      {error && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{error}</p>}
      {hint && !error && <p className="mt-1 text-xs text-[rgb(var(--c-muted))]">{hint}</p>}
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────────
export function Select({ error, hint, className = '', children, ...props }) {
  return (
    <div>
      <select {...props} className={`w-full bg-[rgb(var(--c-bg))] border ${error ? 'border-red-400' : 'border-[rgb(var(--c-border))]'} rounded-xl px-3.5 py-2.5 text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:border-green-400 focus:ring-green-200 dark:focus:ring-green-900 transition appearance-none ${className}`}>
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
      {hint && !error && <p className="mt-1 text-xs text-[rgb(var(--c-muted))]">{hint}</p>}
    </div>
  );
}

// ── Textarea ──────────────────────────────────────────────────────
export function Textarea({ error, hint, maxLength, className = '', ...props }) {
  const [count, setCount] = useState(props.value?.length || 0);
  return (
    <div>
      <textarea {...props} maxLength={maxLength}
        onChange={e => { setCount(e.target.value.length); props.onChange?.(e); }}
        className={`w-full bg-[rgb(var(--c-bg))] border ${error ? 'border-red-400' : 'border-[rgb(var(--c-border))]'} rounded-xl px-3.5 py-2.5 text-sm text-[rgb(var(--c-text))] placeholder-[rgb(var(--c-muted))] resize-vertical focus:outline-none focus:ring-2 focus:border-green-400 focus:ring-green-200 dark:focus:ring-green-900 transition min-h-[80px] ${className}`} />
      <div className="flex items-center justify-between mt-1">
        {error ? <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p> : hint ? <p className="text-xs text-[rgb(var(--c-muted))]">{hint}</p> : <span />}
        {maxLength && <p className={`text-xs ${count > maxLength * 0.9 ? 'text-amber-500' : 'text-[rgb(var(--c-muted))]'}`}>{count}/{maxLength}</p>}
      </div>
    </div>
  );
}

// ── Toggle ────────────────────────────────────────────────────────
export function Toggle({ checked, onChange, size = 'md', disabled = false, label, labelPos = 'right' }) {
  const sz = { sm: { track:'w-8 h-4', thumb:'w-3 h-3', translate:'translate-x-4' }, md: { track:'w-11 h-6', thumb:'w-5 h-5', translate:'translate-x-5' }, lg: { track:'w-14 h-7', thumb:'w-6 h-6', translate:'translate-x-7' } }[size] || { track:'w-11 h-6', thumb:'w-5 h-5', translate:'translate-x-5' };
  const btn = (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled}
      onClick={() => !disabled && onChange?.(!checked)}
      className={`relative inline-flex items-center ${sz.track} rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1 ${checked ? 'bg-green-600' : 'bg-gray-300 dark:bg-gray-600'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
      <span className={`inline-block ${sz.thumb} rounded-full bg-white shadow-sm transform transition-transform duration-200 ${checked ? sz.translate : 'translate-x-0.5'}`} />
    </button>
  );
  if (!label) return btn;
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      {labelPos === 'left' && <span className="text-sm text-[rgb(var(--c-text))]">{label}</span>}
      {btn}
      {labelPos === 'right' && <span className="text-sm text-[rgb(var(--c-text))]">{label}</span>}
    </label>
  );
}

// ── FormField ─────────────────────────────────────────────────────
export function FormField({ label, required, hint, error, children, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="block text-xs font-bold text-[rgb(var(--c-text))] mb-1.5 uppercase tracking-wide">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-[rgb(var(--c-muted))]">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3 shrink-0" />{error}</p>}
    </div>
  );
}

// ── SearchInput ───────────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[rgb(var(--c-muted))]" />
      <input value={value} onChange={e => onChange(e.target.value)}
        className="w-full pl-9 pr-8 py-2.5 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl text-sm text-[rgb(var(--c-text))] placeholder-[rgb(var(--c-muted))] focus:outline-none focus:ring-2 focus:border-green-400 focus:ring-green-200 transition"
        placeholder={placeholder} />
      {value && <button onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] hover:text-red-500 transition"><X className="w-3.5 h-3.5" /></button>}
    </div>
  );
}

// ── Tabs ──────────────────────────────────────────────────────────
export function Tabs({ tabs, active, onChange, variant = 'underline', className = '' }) {
  if (variant === 'pills') {
    return (
      <div className={`flex flex-wrap gap-1.5 ${className}`}>
        {tabs.map(t => (
          <button key={t.value} onClick={() => onChange(t.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${active === t.value ? 'bg-green-600 text-white shadow-sm' : 'text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] hover:text-[rgb(var(--c-text))]'}`}>
            {t.icon}{t.label}{t.count !== undefined && <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${active === t.value ? 'bg-white/30 text-white' : 'bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>{t.count}</span>}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className={`flex border-b border-[rgb(var(--c-border))] overflow-x-auto ${className}`}>
      {tabs.map(t => (
        <button key={t.value} onClick={() => onChange(t.value)}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${active === t.value ? 'border-green-600 text-green-600' : 'border-transparent text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:border-gray-300'}`}>
          {t.icon}{t.label}{t.count !== undefined && <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ml-1 ${active === t.value ? 'bg-green-100 text-green-700' : 'bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] border border-[rgb(var(--c-border))]'}`}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, subtitle, children, size = 'md', footer, noPad = false }) {
  const sizeClass = { xs:'max-w-xs', sm:'max-w-sm', md:'max-w-lg', lg:'max-w-2xl', xl:'max-w-4xl', '2xl':'max-w-6xl', full:'max-w-[95vw]' }[size] || 'max-w-lg';
  useEffect(() => {
    if (isOpen) { document.body.style.overflow = 'hidden'; }
    else { document.body.style.overflow = ''; }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape' && isOpen) onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizeClass} bg-[rgb(var(--c-surface))] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[94vh] sm:max-h-[90vh] overflow-hidden`}>
        <div className="flex items-start justify-between p-5 pb-4 shrink-0 border-b border-[rgb(var(--c-border))]">
          <div className="pr-4">
            <h2 className="text-base font-extrabold text-[rgb(var(--c-text))] leading-tight">{title}</h2>
            {subtitle && <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="shrink-0 p-1.5 rounded-xl text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] hover:text-[rgb(var(--c-text))] transition">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className={`flex-1 overflow-y-auto ${noPad ? '' : 'p-5'}`}>{children}</div>
        {footer && <div className="p-5 pt-4 border-t border-[rgb(var(--c-border))] flex items-center justify-end gap-3 shrink-0">{footer}</div>}
      </div>
    </div>
  );
}

// ── Drawer ────────────────────────────────────────────────────────
export function Drawer({ isOpen, onClose, title, children, side = 'right', width = 'w-96' }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);
  useEffect(() => {
    const h = e => { if (e.key === 'Escape' && isOpen) onClose?.(); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  const pos = side === 'right' ? 'right-0 top-0 bottom-0' : side === 'left' ? 'left-0 top-0 bottom-0' : 'bottom-0 left-0 right-0';
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`absolute ${pos} ${width} bg-[rgb(var(--c-surface))] shadow-2xl flex flex-col`}>
        <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--c-border))] shrink-0">
          <h3 className="font-extrabold text-[rgb(var(--c-text))]">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] transition"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

// ── ConfirmDialog ─────────────────────────────────────────────────
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', loading = false, icon, variant = 'danger' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[rgb(var(--c-surface))] rounded-2xl shadow-2xl p-6 w-full max-w-md">
        <div className="flex items-start gap-4 mb-4">
          {icon && <div className="shrink-0 text-2xl">{icon}</div>}
          <div>
            <h3 className="font-extrabold text-[rgb(var(--c-text))] text-base mb-1">{title}</h3>
            <p className="text-sm text-[rgb(var(--c-muted))] leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onClose} disabled={loading}>{cancelLabel}</Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

// ── AlertBanner ───────────────────────────────────────────────────
export function AlertBanner({ type = 'info', title, message, dismissible = false, onDismiss, action, actionLabel }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const cfg = {
    info:    { bg:'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800', icon:<Info className="w-4 h-4 text-blue-500 shrink-0" />, title:'text-blue-800 dark:text-blue-300', msg:'text-blue-700 dark:text-blue-400' },
    success: { bg:'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800', icon:<CheckCircle className="w-4 h-4 text-green-500 shrink-0" />, title:'text-green-800 dark:text-green-300', msg:'text-green-700 dark:text-green-400' },
    warning: { bg:'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800', icon:<AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />, title:'text-amber-800 dark:text-amber-300', msg:'text-amber-700 dark:text-amber-400' },
    error:   { bg:'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800', icon:<AlertCircle className="w-4 h-4 text-red-500 shrink-0" />, title:'text-red-800 dark:text-red-300', msg:'text-red-700 dark:text-red-400' },
  }[type] || {};
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${cfg.bg}`}>
      {cfg.icon}
      <div className="flex-1 min-w-0">
        {title && <p className={`text-sm font-bold ${cfg.title}`}>{title}</p>}
        {message && <p className={`text-xs mt-0.5 leading-relaxed ${cfg.msg}`}>{message}</p>}
        {action && <button onClick={action} className={`text-xs font-bold underline mt-1 ${cfg.title}`}>{actionLabel}</button>}
      </div>
      {dismissible && <button onClick={() => { setDismissed(true); onDismiss?.(); }} className="text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition shrink-0"><X className="w-3.5 h-3.5" /></button>}
    </div>
  );
}

// ── ProgressBar ───────────────────────────────────────────────────
export function ProgressBar({ value, max = 100, color = 'green', height = 'h-2', label, showPct = false, animated = false, className = '' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colors = { green:'bg-green-500', red:'bg-red-500', amber:'bg-amber-400', blue:'bg-blue-500', purple:'bg-purple-500', orange:'bg-orange-500', teal:'bg-teal-500', gray:'bg-gray-400', pink:'bg-pink-500', indigo:'bg-indigo-500' };
  return (
    <div className={className}>
      {(label || showPct) && <div className="flex justify-between text-xs text-[rgb(var(--c-muted))] mb-1"><span>{label}</span>{showPct && <span className="font-bold">{Math.round(pct)}%</span>}</div>}
      <div className={`w-full ${height} rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden`}>
        <div className={`${height} rounded-full transition-all duration-500 ${colors[color] || colors.green} ${animated ? 'animate-pulse' : ''}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────
export function StatCard({ label, value, unit, color = 'green', icon, change, changeType, subtitle, sparkline, className = '' }) {
  const colors = { green:'text-green-600', blue:'text-blue-600', red:'text-red-500', amber:'text-amber-500', purple:'text-purple-600', orange:'text-orange-500', teal:'text-teal-600', pink:'text-pink-600', gray:'text-gray-500' };
  const bg = { green:'from-green-50 to-transparent dark:from-green-900/20', blue:'from-blue-50 to-transparent dark:from-blue-900/20', red:'from-red-50 to-transparent dark:from-red-900/20', amber:'from-amber-50 to-transparent dark:from-amber-900/20', purple:'from-purple-50 to-transparent dark:from-purple-900/20', orange:'from-orange-50 to-transparent dark:from-orange-900/20', teal:'from-teal-50 to-transparent dark:from-teal-900/20' };
  return (
    <div className={`relative bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 shadow-sm overflow-hidden ${className}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${bg[color] || bg.green} pointer-events-none`} />
      <div className="relative">
        <div className="flex items-start justify-between mb-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[rgb(var(--c-muted))]">{label}</p>
          {icon && <div className={`${colors[color] || colors.green} opacity-70`}>{icon}</div>}
        </div>
        <p className={`text-2xl font-extrabold ${colors[color] || colors.green} leading-none mb-1`}>{value}{unit && <span className="text-sm font-semibold ml-1 opacity-70">{unit}</span>}</p>
        <div className="flex items-center justify-between">
          <div>
            {change !== undefined && (
              <span className={`text-[10px] font-bold flex items-center gap-0.5 ${changeType === 'up' ? 'text-green-600' : changeType === 'down' ? 'text-red-500' : 'text-[rgb(var(--c-muted))]'}`}>
                {changeType === 'up' ? '↑' : changeType === 'down' ? '↓' : ''}  {change}%
              </span>
            )}
            {subtitle && <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{subtitle}</p>}
          </div>
          {sparkline && (
            <svg width="60" height="24" className="opacity-60">
              {sparkline.length > 1 && (() => {
                const max = Math.max(...sparkline);
                const min = Math.min(...sparkline);
                const range = max - min || 1;
                const pts = sparkline.map((v, i) => `${(i/(sparkline.length-1))*60},${24-((v-min)/range)*20}`).join(' ');
                return <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" className={colors[color]||colors.green} />;
              })()}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Table ─────────────────────────────────────────────────────────
export function Table({ columns, data, loading, onRowClick, emptyMessage = 'No data.', emptyIcon = '📋', sortBy, sortDir, onSort, selectedIds = [], onSelectAll, onSelectRow, stickyHeader = false }) {
  const hasSelect = onSelectAll && onSelectRow;
  if (loading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr>{columns.map(c => <th key={c.key} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[rgb(var(--c-muted))] bg-[rgb(var(--c-bg))]">{c.label}</th>)}</tr></thead>
          <tbody>{[...Array(5)].map((_,i) => <tr key={i}>{columns.map(c => <td key={c.key} className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /></td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
  if (!data?.length) {
    return <div className="text-center py-16 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-2">{emptyIcon}</p><p className="text-sm font-medium">{emptyMessage}</p></div>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className={stickyHeader ? 'sticky top-0 z-10' : ''}>
          <tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
            {hasSelect && <th className="px-4 py-3 w-8"><input type="checkbox" checked={selectedIds.length === data.length && data.length > 0} onChange={e => onSelectAll(e.target.checked)} className="rounded text-green-600 border-gray-300" /></th>}
            {columns.map(c => (
              <th key={c.key} className={`px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-[rgb(var(--c-muted))] whitespace-nowrap ${c.sortable ? 'cursor-pointer hover:text-[rgb(var(--c-text))] select-none' : ''}`} onClick={c.sortable ? () => onSort?.(c.key) : undefined}>
                <span className="flex items-center gap-1">
                  {c.label}
                  {c.sortable && sortBy === c.key && (sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[rgb(var(--c-border))]">
          {data.map((row, i) => (
            <tr key={row._id || i} onClick={() => onRowClick?.(row)}
              className={`transition-colors ${onRowClick ? 'cursor-pointer hover:bg-[rgb(var(--c-bg))]' : ''} ${selectedIds.includes(row._id) ? 'bg-green-50 dark:bg-green-900/10' : ''}`}>
              {hasSelect && <td className="px-4 py-3"><input type="checkbox" checked={selectedIds.includes(row._id)} onChange={e => { e.stopPropagation(); onSelectRow(row._id, e.target.checked); }} onClick={e => e.stopPropagation()} className="rounded text-green-600 border-gray-300" /></td>}
              {columns.map(c => (
                <td key={c.key} className="px-4 py-3 whitespace-nowrap">
                  {c.render ? c.render(row[c.key], row) : <span className="text-[rgb(var(--c-text))]">{row[c.key]}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Pagination ────────────────────────────────────────────────────
export function Pagination({ page, pages, total, limit, onChange }) {
  if (pages <= 1) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const pageNums = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || (i >= page - 1 && i <= page + 1)) pageNums.push(i);
    else if (i === page - 2 || i === page + 2) pageNums.push('...');
  }
  const unique = [...new Set(pageNums)];
  return (
    <div className="flex items-center justify-between py-3 text-xs">
      <p className="text-[rgb(var(--c-muted))]">Showing <span className="font-bold text-[rgb(var(--c-text))]">{from}–{to}</span> of <span className="font-bold text-[rgb(var(--c-text))]">{total}</span></p>
      <div className="flex items-center gap-1">
        <button onClick={() => onChange(page - 1)} disabled={page <= 1} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] disabled:opacity-40 transition"><ChevronLeft className="w-3.5 h-3.5" /></button>
        {unique.map((p, i) => p === '...' ? <span key={`e${i}`} className="px-1 text-[rgb(var(--c-muted))]">…</span> :
          <button key={p} onClick={() => onChange(p)} className={`w-7 h-7 rounded-lg text-xs font-semibold transition ${page === p ? 'bg-green-600 text-white shadow-sm' : 'text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))]'}`}>{p}</button>
        )}
        <button onClick={() => onChange(page + 1)} disabled={page >= pages} className="p-1.5 rounded-lg text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] disabled:opacity-40 transition"><ChevronRight className="w-3.5 h-3.5" /></button>
      </div>
    </div>
  );
}

// ── PageHeader ────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions, breadcrumb, badge }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
      <div>
        {breadcrumb && <nav className="flex items-center gap-1.5 text-xs text-[rgb(var(--c-muted))] mb-1">{breadcrumb.map((b, i) => <span key={i} className="flex items-center gap-1.5">{b}{i < breadcrumb.length - 1 && <ChevronRight className="w-3 h-3 opacity-50" />}</span>)}</nav>}
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-extrabold text-[rgb(var(--c-text))]">{title}</h1>
          {badge && badge}
        </div>
        {subtitle && <p className="text-sm text-[rgb(var(--c-muted))] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

// ── KanbanCard ────────────────────────────────────────────────────
export function KanbanCard({ task, onClick, onDrag }) {
  const priorityColors = { urgent:'border-l-red-500', high:'border-l-orange-400', medium:'border-l-blue-400', low:'border-l-gray-300' };
  const done = task.checklist?.filter(c => c.done).length || 0;
  const total = task.checklist?.length || 0;
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  return (
    <div draggable onDragStart={onDrag} onClick={onClick}
      className={`bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] border-l-4 ${priorityColors[task.priority] || 'border-l-gray-300'} rounded-xl p-3 cursor-pointer hover:shadow-md transition-all active:scale-95 select-none`}>
      <p className="text-xs font-semibold text-[rgb(var(--c-text))] leading-snug mb-2 line-clamp-2">{task.title}</p>
      {task.fieldName && <p className="text-[10px] text-green-600 font-bold mb-1.5">📍 {task.fieldName}</p>}
      {task.assignedTo?.length > 0 && <div className="flex items-center gap-1 mb-1.5">{task.assignedTo.slice(0,3).map(a => <span key={a} className="w-5 h-5 rounded-full bg-green-600 text-white text-[8px] font-extrabold flex items-center justify-center" title={a}>{a.split(' ').map(n=>n[0]).join('').slice(0,2)}</span>)}{task.assignedTo.length > 3 && <span className="text-[9px] text-[rgb(var(--c-muted))]">+{task.assignedTo.length-3}</span>}</div>}
      {total > 0 && <div className="mb-1.5"><ProgressBar value={done} max={total} height="h-1" color="green" /><p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{done}/{total} done</p></div>}
      <div className="flex items-center justify-between mt-1.5">
        {task.dueDate ? <span className={`text-[9px] font-semibold ${isOverdue ? 'text-red-500' : 'text-[rgb(var(--c-muted))]'}`}>{isOverdue ? '⚠ ' : '📅 '}{new Date(task.dueDate).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})}</span> : <span />}
        {task.estimatedHours > 0 && <span className="text-[9px] text-[rgb(var(--c-muted))]">⏱ {task.estimatedHours}h</span>}
      </div>
    </div>
  );
}

// ── FileUpload ────────────────────────────────────────────────────
export function FileUpload({ onFiles, accept, maxSize = 10, multiple = false, label = 'Drop files or click to upload', hint }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef(null);
  const handle = files => {
    setError('');
    const valid = [...files].filter(f => {
      if (maxSize && f.size > maxSize * 1024 * 1024) { setError(`File "${f.name}" exceeds ${maxSize}MB limit.`); return false; }
      return true;
    });
    if (valid.length) onFiles?.(valid);
  };
  return (
    <div>
      <div onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={e => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files); }}
        onClick={() => ref.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${dragging ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 'border-[rgb(var(--c-border))] hover:border-green-300 hover:bg-[rgb(var(--c-bg))]'}`}>
        <Upload className="w-6 h-6 mx-auto mb-2 text-[rgb(var(--c-muted))]" />
        <p className="text-sm text-[rgb(var(--c-muted))] font-medium">{label}</p>
        {hint && <p className="text-xs text-[rgb(var(--c-muted))] mt-1 opacity-70">{hint}</p>}
        <input ref={ref} type="file" accept={accept} multiple={multiple} className="hidden" onChange={e => handle(e.target.files)} />
      </div>
      {error && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
    </div>
  );
}

// ── Tooltip ───────────────────────────────────────────────────────
export function Tooltip({ children, content, side = 'top' }) {
  const [show, setShow] = useState(false);
  const pos = { top:'-top-8 left-1/2 -translate-x-1/2', bottom:'top-full mt-1.5 left-1/2 -translate-x-1/2', left:'right-full mr-1.5 top-1/2 -translate-y-1/2', right:'left-full ml-1.5 top-1/2 -translate-y-1/2' }[side];
  return (
    <div className="relative inline-flex" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && content && <div className={`absolute ${pos} z-50 px-2.5 py-1.5 bg-gray-800 dark:bg-gray-900 text-white text-[10px] rounded-lg whitespace-nowrap shadow-xl pointer-events-none`}>{content}</div>}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────────
export function EmptyState({ icon = '📋', title, message, action, actionLabel = 'Get Started' }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-base font-extrabold text-[rgb(var(--c-text))] mb-1">{title}</h3>
      {message && <p className="text-sm text-[rgb(var(--c-muted))] mb-5 max-w-sm mx-auto leading-relaxed">{message}</p>}
      {action && <Button onClick={action}>{actionLabel}</Button>}
    </div>
  );
}

// ── DataCard ──────────────────────────────────────────────────────
export function DataCard({ title, subtitle, headerRight, children, loading = false, className = '', noPad = false, collapsible = false }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={`bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-sm ${className}`}>
      {(title || headerRight) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-[rgb(var(--c-border))]">
          <div>
            <h3 className="text-sm font-extrabold text-[rgb(var(--c-text))]">{title}</h3>
            {subtitle && <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2">
            {headerRight}
            {collapsible && <button onClick={() => setCollapsed(p => !p)} className="text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition p-1"><ChevronDown className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} /></button>}
          </div>
        </div>
      )}
      {!collapsed && (
        loading ? (
          <div className={noPad ? '' : 'p-5'}>
            <div className="space-y-3">{[...Array(4)].map((_,i) => <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" style={{ width: `${80-i*15}%` }} />)}</div>
          </div>
        ) : (
          <div className={noPad ? '' : 'p-5'}>{children}</div>
        )
      )}
    </div>
  );
}

// ── NumberInput ───────────────────────────────────────────────────
export function NumberInput({ value, onChange, min = 0, max, step = 1, className = '', suffix, prefix }) {
  const dec = () => { const n = Number(value) - step; onChange(min !== undefined ? Math.max(min, n) : n); };
  const inc = () => { const n = Number(value) + step; onChange(max !== undefined ? Math.min(max, n) : n); };
  return (
    <div className={`flex items-center border border-[rgb(var(--c-border))] rounded-xl overflow-hidden bg-[rgb(var(--c-bg))] ${className}`}>
      <button type="button" onClick={dec} className="px-3 py-2 text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-border))]/50 hover:text-[rgb(var(--c-text))] transition font-bold text-lg leading-none select-none">−</button>
      <div className="flex items-center justify-center flex-1 min-w-0">
        {prefix && <span className="text-xs text-[rgb(var(--c-muted))] mr-1">{prefix}</span>}
        <input type="number" value={value} min={min} max={max} step={step} onChange={e => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          className="w-full text-center text-sm font-bold text-[rgb(var(--c-text))] bg-transparent border-0 focus:outline-none py-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
        {suffix && <span className="text-xs text-[rgb(var(--c-muted))] ml-1">{suffix}</span>}
      </div>
      <button type="button" onClick={inc} className="px-3 py-2 text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-border))]/50 hover:text-[rgb(var(--c-text))] transition font-bold text-lg leading-none select-none">+</button>
    </div>
  );
}

// ── RatingStars ───────────────────────────────────────────────────
export function RatingStars({ value, onChange, max = 5, readOnly = false }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[...Array(max)].map((_, i) => (
        <button key={i} type="button" disabled={readOnly}
          onClick={() => onChange?.(i + 1)}
          onMouseEnter={() => !readOnly && setHover(i + 1)}
          onMouseLeave={() => !readOnly && setHover(0)}
          className={`transition-transform ${!readOnly ? 'hover:scale-125 cursor-pointer' : 'cursor-default'}`}>
          <Star className={`w-4 h-4 ${(hover || value) > i ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
        </button>
      ))}
    </div>
  );
}

// ── CopyButton ────────────────────────────────────────────────────
export function CopyButton({ text, className = '' }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button onClick={copy} className={`p-1.5 rounded-lg transition ${copied ? 'text-green-500 bg-green-50' : 'text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))]'} ${className}`} title={copied ? 'Copied!' : 'Copy'}>
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

// ── Stepper ───────────────────────────────────────────────────────
export function Stepper({ steps, current, onChange }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <button onClick={() => onChange?.(i)}
            className={`flex items-center gap-2 text-xs font-semibold transition-all ${i === current ? 'text-green-600' : i < current ? 'text-[rgb(var(--c-muted))] hover:text-green-600 cursor-pointer' : 'text-[rgb(var(--c-muted))] cursor-default'}`}>
            <span className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold border-2 transition ${i === current ? 'border-green-600 bg-green-600 text-white' : i < current ? 'border-green-500 bg-green-500 text-white' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))]'}`}>
              {i < current ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </span>
            <span className="hidden sm:block">{step}</span>
          </button>
          {i < steps.length - 1 && <div className={`w-8 sm:w-16 h-0.5 mx-2 transition-colors ${i < current ? 'bg-green-500' : 'bg-[rgb(var(--c-border))]'}`} />}
        </div>
      ))}
    </div>
  );
}

// ── Timeline ──────────────────────────────────────────────────────
export function Timeline({ items }) {
  return (
    <div className="relative">
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[rgb(var(--c-border))]" />
      <div className="space-y-4">
        {items.map((item, i) => (
          <div key={i} className="flex gap-4 relative pl-2">
            <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm border-2 z-10 bg-[rgb(var(--c-surface))] ${item.color === 'green' ? 'border-green-500 text-green-600' : item.color === 'red' ? 'border-red-500 text-red-600' : item.color === 'blue' ? 'border-blue-500 text-blue-600' : item.color === 'amber' ? 'border-amber-500 text-amber-600' : 'border-gray-300 text-gray-500'}`}>
              {item.icon || (i + 1)}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center justify-between mb-0.5">
                <p className="text-sm font-bold text-[rgb(var(--c-text))]">{item.title}</p>
                <span className="text-[10px] text-[rgb(var(--c-muted))]">{item.time}</span>
              </div>
              {item.description && <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed">{item.description}</p>}
              {item.badge && <span className="inline-block mt-1">{item.badge}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MultiSelect ───────────────────────────────────────────────────
export function MultiSelect({ options, value = [], onChange, placeholder = 'Select options...', maxDisplay = 3 }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  const toggle = opt => { const next = value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt]; onChange(next); };
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen(p => !p)}
        className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:border-green-400 transition">
        <span className={`truncate ${!value.length ? 'text-[rgb(var(--c-muted))]' : ''}`}>
          {value.length === 0 ? placeholder : value.length <= maxDisplay ? value.join(', ') : `${value.slice(0,maxDisplay).join(', ')} +${value.length - maxDisplay}`}
        </span>
        <ChevronDown className={`w-4 h-4 text-[rgb(var(--c-muted))] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl shadow-xl overflow-hidden max-h-52 overflow-y-auto">
          {options.map(opt => (
            <button key={opt} type="button" onClick={() => toggle(opt)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition text-left">
              <span className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition ${value.includes(opt) ? 'border-green-500 bg-green-500' : 'border-[rgb(var(--c-border))]'}`}>
                {value.includes(opt) && <Check className="w-2.5 h-2.5 text-white" />}
              </span>
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── DateRangePicker ───────────────────────────────────────────────
export function DateRangePicker({ startDate, endDate, onStartChange, onEndChange, label = 'Date Range' }) {
  return (
    <div>
      {label && <label className="block text-xs font-bold text-[rgb(var(--c-text))] mb-1.5 uppercase tracking-wide">{label}</label>}
      <div className="flex items-center gap-2">
        <input type="date" value={startDate} onChange={e => onStartChange(e.target.value)}
          className="flex-1 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl px-3 py-2.5 text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:border-green-400 transition" />
        <span className="text-[rgb(var(--c-muted))] text-xs font-bold shrink-0">to</span>
        <input type="date" value={endDate} onChange={e => onEndChange(e.target.value)} min={startDate}
          className="flex-1 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl px-3 py-2.5 text-sm text-[rgb(var(--c-text))] focus:outline-none focus:ring-2 focus:border-green-400 transition" />
      </div>
    </div>
  );
}

// ── ScoreCard ─────────────────────────────────────────────────────
export function ScoreCard({ score, maxScore = 100, label, description, color = 'green' }) {
  const pct = (score / maxScore) * 100;
  const r = 40, circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const strokeColors = { green:'#16a34a', blue:'#2563eb', amber:'#d97706', red:'#dc2626', purple:'#7c3aed', teal:'#0d9488' };
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(var(--c-border))" strokeWidth="10" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={strokeColors[color] || strokeColors.green} strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-700" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{score}</p>
          <p className="text-[9px] text-[rgb(var(--c-muted))]">/{maxScore}</p>
        </div>
      </div>
      <p className="text-sm font-bold text-[rgb(var(--c-text))] mt-2">{label}</p>
      {description && <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{description}</p>}
    </div>
  );
}

// ── FilterBar ─────────────────────────────────────────────────────
export function FilterBar({ filters, onClear, children, resultCount }) {
  const hasFilters = filters.some(f => f);
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 flex flex-wrap gap-3 items-center">
      <SlidersHorizontal className="w-4 h-4 text-[rgb(var(--c-muted))] shrink-0" />
      {children}
      {hasFilters && <Button variant="ghost" size="sm" onClick={onClear} icon={<X className="w-3.5 h-3.5" />}>Clear</Button>}
      {resultCount !== undefined && <span className="text-xs text-[rgb(var(--c-muted))] ml-auto">{resultCount} result{resultCount !== 1 ? 's' : ''}</span>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// ── v7 NEW COMPONENTS ─────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════

// ── ActivityFeed ──────────────────────────────────────────────────
export function ActivityFeed({ items = [], maxItems = 8, emptyMessage = 'No activity yet.' }) {
  const ACT_COLORS = { create:'green', update:'blue', delete:'red', login:'purple', harvest:'orange', alert:'red', note:'gray', complete:'green', pending:'amber', assign:'blue' };
  const shown = items.slice(0, maxItems);
  if (!shown.length) return <p className="text-xs text-[rgb(var(--c-muted))] text-center py-6">{emptyMessage}</p>;
  return (
    <div className="space-y-0">
      {shown.map((item, i) => (
        <div key={i} className="flex gap-3 py-3 border-b border-[rgb(var(--c-border))] last:border-0">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 bg-${ACT_COLORS[item.type]||'gray'}-100 dark:bg-${ACT_COLORS[item.type]||'gray'}-900/30 text-${ACT_COLORS[item.type]||'gray'}-600`}>
            {item.icon || '•'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[rgb(var(--c-text))] leading-snug">{item.title}</p>
            {item.description && <p className="text-[10px] text-[rgb(var(--c-muted))] truncate mt-0.5">{item.description}</p>}
          </div>
          <p className="text-[10px] text-[rgb(var(--c-muted))] shrink-0 mt-0.5">{item.time}</p>
        </div>
      ))}
    </div>
  );
}

// ── MiniCalendar ──────────────────────────────────────────────────
export function MiniCalendar({ events = [], onDateClick }) {
  const [current, setCurrent] = useState(() => new Date());
  const year = current.getFullYear(), month = current.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const eventDates = new Set(events.map(e => e.date));
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const monthName = current.toLocaleString('default', { month: 'long', year: 'numeric' });
  return (
    <div className="select-none">
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setCurrent(new Date(year, month - 1, 1))} className="p-1 rounded-lg hover:bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] transition"><ChevronLeft className="w-4 h-4" /></button>
        <p className="text-xs font-bold text-[rgb(var(--c-text))]">{monthName}</p>
        <button onClick={() => setCurrent(new Date(year, month + 1, 1))} className="p-1 rounded-lg hover:bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] transition"><ChevronRight className="w-4 h-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <p key={d} className="text-center text-[9px] font-bold text-[rgb(var(--c-muted))] py-1">{d}</p>)}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          const hasEvent = eventDates.has(dateStr);
          return (
            <button key={i} onClick={() => onDateClick?.(dateStr)}
              className={`relative aspect-square rounded-lg flex items-center justify-center text-[11px] font-semibold transition-all
                ${isToday ? 'bg-green-600 text-white' : 'hover:bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]'}`}>
              {d}
              {hasEvent && !isToday && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-green-500" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── GaugeChart ────────────────────────────────────────────────────
export function GaugeChart({ value, max = 100, label, color = 'green', size = 100 }) {
  const pct = Math.min(value / max, 1);
  const angle = pct * 180;
  const r = size * 0.38, cx = size / 2, cy = size * 0.55;
  const toRad = deg => (deg - 180) * Math.PI / 180;
  const x1 = cx + r * Math.cos(toRad(0)), y1 = cy + r * Math.sin(toRad(0));
  const x2 = cx + r * Math.cos(toRad(angle)), y2 = cy + r * Math.sin(toRad(angle));
  const largeArc = angle > 90 ? 1 : 0;
  const colors = { green:'#16a34a', amber:'#d97706', red:'#dc2626', blue:'#2563eb', purple:'#7c3aed', teal:'#0d9488' };
  const c = colors[color] || colors.green;
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.6} viewBox={`0 0 ${size} ${size * 0.6}`}>
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="rgb(var(--c-border))" strokeWidth={size * 0.07} strokeLinecap="round" />
        {pct > 0 && <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${x2} ${y2}`} fill="none" stroke={c} strokeWidth={size * 0.07} strokeLinecap="round" />}
        <text x={cx} y={cy - 2} textAnchor="middle" fontSize={size * 0.2} fontWeight="bold" fill={c}>{Math.round(value)}</text>
      </svg>
      {label && <p className="text-[10px] text-[rgb(var(--c-muted))] -mt-1">{label}</p>}
    </div>
  );
}

// ── HeatmapGrid ───────────────────────────────────────────────────
export function HeatmapGrid({ data = [], rows = 7, cols = 12, colorScale, getLabel }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const getColor = (v) => {
    if (colorScale) return colorScale(v, max);
    const pct = v / max;
    if (pct === 0) return 'rgb(var(--c-bg))';
    if (pct < 0.25) return '#bbf7d0';
    if (pct < 0.5)  return '#4ade80';
    if (pct < 0.75) return '#16a34a';
    return '#14532d';
  };
  return (
    <div className="flex gap-0.5 flex-wrap">
      {data.map((d, i) => (
        <div key={i} title={getLabel ? getLabel(d) : `${d.date}: ${d.value}`}
          className="w-3.5 h-3.5 rounded-sm transition-opacity hover:opacity-70 cursor-pointer"
          style={{ backgroundColor: getColor(d.value) }} />
      ))}
    </div>
  );
}

// ── SplitStat ─────────────────────────────────────────────────────
export function SplitStat({ items = [] }) {
  return (
    <div className={`grid grid-cols-${items.length} divide-x divide-[rgb(var(--c-border))]`}>
      {items.map((item, i) => (
        <div key={i} className="px-4 py-3 text-center first:pl-0 last:pr-0">
          <p className="text-[10px] text-[rgb(var(--c-muted))] mb-0.5">{item.label}</p>
          <p className={`text-xl font-extrabold text-${item.color||'gray'}-600`}>{item.value}</p>
          {item.change !== undefined && (
            <p className={`text-[9px] font-bold ${item.change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {item.change >= 0 ? '▲' : '▼'} {Math.abs(item.change)}%
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

// ── NotificationPanel ─────────────────────────────────────────────
export function NotificationPanel({ notifications = [], onMarkRead, onClear }) {
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden shadow-xl w-80">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--c-border))]">
        <p className="font-bold text-sm text-[rgb(var(--c-text))]">Notifications</p>
        <div className="flex gap-2">
          {notifications.some(n => !n.read) && <button onClick={onMarkRead} className="text-[10px] text-green-600 hover:text-green-700 font-bold">Mark all read</button>}
          {notifications.length > 0 && <button onClick={onClear} className="text-[10px] text-[rgb(var(--c-muted))] hover:text-red-500">Clear</button>}
        </div>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="text-xs text-[rgb(var(--c-muted))] text-center py-8">All caught up! 🎉</p>
        ) : notifications.map((n, i) => (
          <div key={i} className={`flex gap-3 px-4 py-3 border-b border-[rgb(var(--c-border))] last:border-0 ${!n.read ? 'bg-blue-50 dark:bg-blue-900/10' : ''}`}>
            <span className="text-lg shrink-0">{n.icon || '🔔'}</span>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-semibold ${!n.read ? 'text-[rgb(var(--c-text))]' : 'text-[rgb(var(--c-muted))]'}`}>{n.title}</p>
              <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{n.time}</p>
            </div>
            {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── QuickAction ────────────────────────────────────────────────────
export function QuickActionGrid({ actions = [] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {actions.map((a, i) => (
        <button key={i} onClick={a.onClick}
          className="flex flex-col items-center gap-2 p-4 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-2xl hover:border-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all group text-center">
          <span className="text-2xl group-hover:scale-110 transition-transform">{a.icon}</span>
          <p className="text-xs font-bold text-[rgb(var(--c-text))] leading-tight">{a.label}</p>
          {a.shortcut && <kbd className="text-[9px] bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] px-1.5 py-0.5 rounded font-mono">{a.shortcut}</kbd>}
        </button>
      ))}
    </div>
  );
}

// ── CompareBar ────────────────────────────────────────────────────
export function CompareBar({ label, value1, value2, label1 = 'Current', label2 = 'Previous', color1 = 'green', color2 = 'blue', max }) {
  const m = max || Math.max(value1, value2, 1);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1">
        <span>{label}</span>
        <span className={value1 >= value2 ? 'text-green-600' : 'text-red-500'}>{value1 >= value2 ? '▲' : '▼'} {Math.abs(Math.round((value1-value2)/Math.max(value2,1)*100))}%</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] w-16 text-right text-[rgb(var(--c-muted))]">{label1}</span>
        <div className="flex-1 h-2.5 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden">
          <div className={`h-full bg-${color1}-500 rounded-full transition-all`} style={{width:`${value1/m*100}%`}} />
        </div>
        <span className="text-[10px] font-bold text-[rgb(var(--c-text))] w-12">{value1.toLocaleString()}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] w-16 text-right text-[rgb(var(--c-muted))]">{label2}</span>
        <div className="flex-1 h-2.5 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden">
          <div className={`h-full bg-${color2}-400 rounded-full transition-all opacity-60`} style={{width:`${value2/m*100}%`}} />
        </div>
        <span className="text-[10px] font-bold text-[rgb(var(--c-muted))] w-12">{value2.toLocaleString()}</span>
      </div>
    </div>
  );
}

// ── InlineEdit ────────────────────────────────────────────────────
export function InlineEdit({ value, onSave, className = '' }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  const ref = useRef(null);
  useEffect(() => { if (editing) ref.current?.focus(); }, [editing]);
  const save = () => { onSave?.(val); setEditing(false); };
  if (!editing) return <span onClick={() => setEditing(true)} className={`cursor-text hover:bg-yellow-50 dark:hover:bg-yellow-900/20 px-1 rounded transition ${className}`}>{val}</span>;
  return (
    <input ref={ref} value={val} onChange={e => setVal(e.target.value)}
      onBlur={save} onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setVal(value); setEditing(false); } }}
      className={`bg-yellow-50 dark:bg-yellow-900/20 border-b-2 border-yellow-500 outline-none px-1 ${className}`} />
  );
}

// ── TagInput ──────────────────────────────────────────────────────
export function TagInput({ value = [], onChange, placeholder = 'Add tag...', suggestions = [] }) {
  const [input, setInput] = useState('');
  const [showSug, setShowSug] = useState(false);
  const filtered = suggestions.filter(s => s.toLowerCase().includes(input.toLowerCase()) && !value.includes(s));
  const addTag = (tag) => {
    const t = tag.trim();
    if (t && !value.includes(t)) { onChange([...value, t]); }
    setInput(''); setShowSug(false);
  };
  return (
    <div className="relative">
      <div className="flex flex-wrap gap-1.5 p-2 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl min-h-[44px]">
        {value.map(tag => (
          <span key={tag} className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full">
            {tag}
            <button onClick={() => onChange(value.filter(t => t !== tag))} className="hover:text-red-500 transition"><X className="w-2.5 h-2.5" /></button>
          </span>
        ))}
        <input value={input} onChange={e => { setInput(e.target.value); setShowSug(true); }}
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ',') && input) { e.preventDefault(); addTag(input); } }}
          onFocus={() => setShowSug(true)} onBlur={() => setTimeout(() => setShowSug(false), 150)}
          placeholder={value.length === 0 ? placeholder : ''} className="flex-1 min-w-24 bg-transparent text-xs outline-none text-[rgb(var(--c-text))] placeholder-[rgb(var(--c-muted))]" />
      </div>
      {showSug && filtered.length > 0 && (
        <div className="absolute z-50 top-full mt-1 w-full bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl shadow-xl overflow-hidden">
          {filtered.slice(0, 6).map(s => <button key={s} onMouseDown={() => addTag(s)} className="w-full text-left px-3 py-2 text-xs hover:bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))] transition">{s}</button>)}
        </div>
      )}
    </div>
  );
}

// ── StatusBadge (animated) ────────────────────────────────────────
export function LiveBadge({ label = 'Live', color = 'green' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-${color}-100 dark:bg-${color}-900/30 text-${color}-700 dark:text-${color}-400`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-${color}-500 animate-pulse`} />
      {label}
    </span>
  );
}

// ── AccordionList ─────────────────────────────────────────────────
export function AccordionList({ items = [] }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-1">
      {items.map((item, i) => (
        <div key={i} className="border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
          <button onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-[rgb(var(--c-text))] hover:bg-[rgb(var(--c-bg))] transition">
            <span className="flex items-center gap-2">{item.icon && <span>{item.icon}</span>}{item.title}</span>
            <ChevronDown className={`w-4 h-4 text-[rgb(var(--c-muted))] transition-transform ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <div className="px-4 pb-4 text-sm text-[rgb(var(--c-muted))] border-t border-[rgb(var(--c-border))]"><div className="pt-3">{item.content}</div></div>}
        </div>
      ))}
    </div>
  );
}

// ── Breadcrumb ────────────────────────────────────────────────────
export function Breadcrumb({ items = [] }) {
  return (
    <nav className="flex items-center gap-1 text-xs text-[rgb(var(--c-muted))]">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span>/</span>}
          {item.href ? <a href={item.href} className="hover:text-[rgb(var(--c-text))] transition">{item.label}</a> : <span className={i === items.length - 1 ? 'font-bold text-[rgb(var(--c-text))]' : ''}>{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

// ── ValueTrend ────────────────────────────────────────────────────
export function ValueTrend({ value, previous, suffix = '', prefix = '', size = 'md' }) {
  const change = previous ? ((value - previous) / Math.abs(previous) * 100) : 0;
  const up = change >= 0;
  const szCls = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-lg' : 'text-2xl';
  return (
    <div>
      <p className={`${szCls} font-extrabold text-[rgb(var(--c-text))]`}>{prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}</p>
      {previous !== undefined && (
        <p className={`text-[10px] font-bold flex items-center gap-0.5 mt-0.5 ${up ? 'text-green-600' : 'text-red-500'}`}>
          {up ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />}
          {Math.abs(change).toFixed(1)}% vs prev
        </p>
      )}
    </div>
  );
}

// ── v10 APEX PRO COMPONENTS ────────────────────────────────────────

// ── SparklineChart ────────────────────────────────────────────────
export function SparklineChart({ data = [], color = '#22c55e', height = 40, showDots = false }) {
  const pts = data.map((v, i) => ({ v: typeof v === 'number' ? v : v?.value ?? 0, i }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={pts} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <defs>
          <linearGradient id={`sg-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5}
          fill={`url(#sg-${color.replace('#','')})`} dot={showDots ? { r: 2, fill: color } : false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ── KPICard - advanced stat card with sparkline ────────────────────
export function KPICard({ label, value, unit, change, changeType, sparkline = [], color = 'green', icon, target, targetLabel, prefix = '', className = '' }) {
  const colors = { green:'#22c55e', blue:'#3b82f6', amber:'#f59e0b', red:'#ef4444', purple:'#8b5cf6', teal:'#14b8a6', orange:'#f97316', pink:'#ec4899' };
  const c = colors[color] || colors.green;
  const isUp = changeType === 'up';
  const pct = target ? Math.min(100, Math.round(((parseFloat(value)||0) / (parseFloat(target)||1)) * 100)) : null;
  return (
    <div className={`bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 hover:shadow-md transition-all ${className}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <p className="text-[10px] font-semibold text-[rgb(var(--c-muted))] uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-black text-[rgb(var(--c-text))] mt-0.5 leading-tight">{prefix}{value}<span className="text-sm font-medium text-[rgb(var(--c-muted))] ml-1">{unit}</span></p>
        </div>
        {icon && <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${c}20`, color: c }}>{icon}</div>}
      </div>
      {sparkline.length > 0 && <div className="my-2"><SparklineChart data={sparkline} color={c} height={36} /></div>}
      <div className="flex items-center justify-between mt-2">
        {change !== undefined && (
          <span className={`text-[10px] font-bold flex items-center gap-0.5 ${isUp ? 'text-green-600' : 'text-red-500'}`}>
            {isUp ? '↑' : '↓'} {Math.abs(change)}%<span className="text-[rgb(var(--c-muted))] font-normal ml-1">vs last period</span>
          </span>
        )}
        {pct !== null && (
          <div className="flex items-center gap-1.5 ml-auto">
            <div className="w-16 h-1.5 bg-[rgb(var(--c-border))] rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: c }} />
            </div>
            <span className="text-[9px] text-[rgb(var(--c-muted))]">{pct}% {targetLabel||'of target'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── RiskMatrix ────────────────────────────────────────────────────
export function RiskMatrix({ risks = [] }) {
  const cols = ['Rare','Unlikely','Possible','Likely','Certain'];
  const rows = ['Severe','Major','Moderate','Minor','Negligible'];
  const colorMap = {
    '04':'bg-red-600','14':'bg-red-600','24':'bg-red-500','34':'bg-red-500','44':'bg-amber-500',
    '03':'bg-red-500','13':'bg-red-500','23':'bg-amber-500','33':'bg-amber-500','43':'bg-yellow-400',
    '02':'bg-amber-500','12':'bg-amber-400','22':'bg-yellow-400','32':'bg-green-400','42':'bg-green-400',
    '01':'bg-yellow-400','11':'bg-yellow-300','21':'bg-green-400','31':'bg-green-400','41':'bg-green-300',
    '00':'bg-green-300','10':'bg-green-300','20':'bg-green-300','30':'bg-green-200','40':'bg-green-200',
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[9px]">
        <thead>
          <tr>
            <th className="p-1 text-[rgb(var(--c-muted))]">Impact ↓ / Likelihood →</th>
            {cols.map(c => <th key={c} className="p-1 text-center text-[rgb(var(--c-muted))]">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={row}>
              <td className="p-1 font-bold text-[rgb(var(--c-text))]">{row}</td>
              {cols.map((col, ci) => {
                const key = `${ci}${4-ri}`;
                const cell = risks.find(r => r.likelihood === ci && r.impact === (4 - ri));
                return (
                  <td key={col} className="p-0.5">
                    <div className={`w-full aspect-square rounded flex items-center justify-center text-white font-extrabold ${colorMap[key] || 'bg-gray-200'} relative group cursor-pointer hover:ring-2 hover:ring-offset-1 hover:ring-blue-400`}>
                      {cell && <span className="text-[8px]">●</span>}
                      {cell && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-gray-900 text-white text-[9px] rounded-lg px-2 py-1 opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-10">
                          {cell.name}
                        </div>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── BulkActionBar ────────────────────────────────────────────────
export function BulkActionBar({ count, actions = [], onClear }) {
  if (!count) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-gray-900 dark:bg-gray-800 text-white px-5 py-3 rounded-2xl shadow-2xl border border-gray-700 animate-in slide-in-from-bottom-4">
      <span className="text-sm font-bold">{count} selected</span>
      <div className="w-px h-5 bg-gray-600" />
      {actions.map(a => (
        <button key={a.label} onClick={a.onClick} className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${a.variant === 'danger' ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}>
          {a.icon && <span className="mr-1">{a.icon}</span>}{a.label}
        </button>
      ))}
      <button onClick={onClear} className="text-xs text-gray-400 hover:text-white transition ml-1">✕</button>
    </div>
  );
}

// ── CommandPalette ────────────────────────────────────────────────
export function CommandPalette({ isOpen, onClose, commands = [] }) {
  const [q, setQ] = useState('');
  const filtered = q ? commands.filter(c => c.label.toLowerCase().includes(q.toLowerCase()) || c.description?.toLowerCase().includes(q.toLowerCase())) : commands;
  useEffect(() => { if (!isOpen) setQ(''); }, [isOpen]);
  useEffect(() => {
    const handler = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); onClose && onClose(); } if (e.key === 'Escape') onClose && onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[999] flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 p-4 border-b border-[rgb(var(--c-border))]">
          <Search className="w-4 h-4 text-[rgb(var(--c-muted))]" />
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search commands, pages, actions…"
            className="flex-1 bg-transparent text-sm text-[rgb(var(--c-text))] placeholder-[rgb(var(--c-muted))] outline-none" />
          <kbd className="text-[9px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded font-mono">ESC</kbd>
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? <p className="text-center py-6 text-sm text-[rgb(var(--c-muted))]">No commands found</p> :
            filtered.map((cmd, i) => (
              <button key={i} onClick={() => { cmd.action?.(); onClose?.(); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[rgb(var(--c-bg))] text-left transition group">
                {cmd.icon && <span className="text-lg w-6 text-center shrink-0">{cmd.icon}</span>}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[rgb(var(--c-text))] group-hover:text-green-600 transition">{cmd.label}</p>
                  {cmd.description && <p className="text-[9px] text-[rgb(var(--c-muted))] truncate">{cmd.description}</p>}
                </div>
                {cmd.shortcut && <kbd className="text-[9px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded font-mono shrink-0">{cmd.shortcut}</kbd>}
              </button>
            ))
          }
        </div>
        <div className="border-t border-[rgb(var(--c-border))] px-4 py-2 flex gap-4 text-[9px] text-[rgb(var(--c-muted))]">
          <span>↑↓ navigate</span><span>↵ select</span><span>esc close</span>
        </div>
      </div>
    </div>
  );
}

// ── SLAIndicator ──────────────────────────────────────────────────
export function SLAIndicator({ value, thresholds = { good: 90, warning: 70 }, label = '', suffix = '%' }) {
  const color = value >= thresholds.good ? 'text-green-600' : value >= thresholds.warning ? 'text-amber-500' : 'text-red-500';
  const ring = value >= thresholds.good ? 'ring-green-500' : value >= thresholds.warning ? 'ring-amber-500' : 'ring-red-500';
  const r = 20, circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`relative w-14 h-14 ring-2 ${ring} rounded-full flex items-center justify-center`}>
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 50 50">
          <circle cx="25" cy="25" r={r} fill="none" stroke="rgb(var(--c-border))" strokeWidth="3" />
          <circle cx="25" cy="25" r={r} fill="none" stroke="currentColor" strokeWidth="3"
            strokeDasharray={`${dash} ${circ}`} className={color} strokeLinecap="round" />
        </svg>
        <span className={`text-xs font-extrabold ${color}`}>{value}{suffix}</span>
      </div>
      {label && <p className="text-[9px] text-[rgb(var(--c-muted))] text-center">{label}</p>}
    </div>
  );
}

// ── DataTable (advanced table with column visibility, filters) ────
export function DataTable({ columns, data, loading, onRowClick, emptyMessage = 'No data.', emptyIcon = '📋', rowActions, striped = false, compact = false }) {
  const [visibleCols, setVisibleCols] = useState(() => columns.map(c => c.key));
  const [showColPicker, setShowColPicker] = useState(false);
  const visibleColumns = columns.filter(c => visibleCols.includes(c.key));
  return (
    <div>
      <div className="flex justify-end mb-2">
        <div className="relative">
          <button onClick={() => setShowColPicker(!showColPicker)} className="text-[10px] text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] border border-[rgb(var(--c-border))] rounded-lg px-2.5 py-1.5 flex items-center gap-1 transition">
            <SlidersHorizontal className="w-3 h-3" /> Columns
          </button>
          {showColPicker && (
            <div className="absolute right-0 top-full mt-1 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl shadow-xl p-3 min-w-36 z-20 space-y-1">
              {columns.map(c => (
                <label key={c.key} className="flex items-center gap-2 text-xs cursor-pointer hover:text-green-600 transition">
                  <input type="checkbox" checked={visibleCols.includes(c.key)} onChange={e => setVisibleCols(p => e.target.checked ? [...p, c.key] : p.filter(k => k !== c.key))} className="accent-green-600" />
                  {c.label}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[rgb(var(--c-border))]">
        <table className="w-full text-xs">
          <thead className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
            <tr>{visibleColumns.map(c => <th key={c.key} className="px-3 py-2.5 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase tracking-wide whitespace-nowrap">{c.label}</th>)}
              {rowActions && <th className="px-3 py-2.5 text-right font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgb(var(--c-border))]">
            {loading ? Array(5).fill(0).map((_, i) => (
              <tr key={i}>{visibleColumns.map(c => <td key={c.key} className="px-3 py-3"><div className="h-3 bg-[rgb(var(--c-border))] rounded animate-pulse" /></td>)}</tr>
            )) : data.length === 0 ? (
              <tr><td colSpan={visibleColumns.length + (rowActions ? 1 : 0)} className="py-12 text-center"><p className="text-3xl mb-2">{emptyIcon}</p><p className="text-sm text-[rgb(var(--c-muted))]">{emptyMessage}</p></td></tr>
            ) : data.map((row, ri) => (
              <tr key={ri} onClick={() => onRowClick?.(row)} className={`hover:bg-[rgb(var(--c-bg))] transition ${onRowClick ? 'cursor-pointer' : ''} ${striped && ri % 2 === 0 ? 'bg-[rgb(var(--c-bg))]/40' : ''}`}>
                {visibleColumns.map(c => <td key={c.key} className={`px-3 ${compact ? 'py-1.5' : 'py-2.5'} text-[rgb(var(--c-text))]`}>{c.render ? c.render(row[c.key], row) : row[c.key]}</td>)}
                {rowActions && <td className="px-3 py-2 text-right"><div className="flex justify-end gap-1">{rowActions(row)}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── MetricRing ────────────────────────────────────────────────────
export function MetricRing({ value, max = 100, label, sublabel, color = 'green', size = 120 }) {
  const colors = { green: '#22c55e', blue: '#3b82f6', amber: '#f59e0b', red: '#ef4444', purple: '#8b5cf6', teal: '#14b8a6' };
  const c = colors[color] || colors.green;
  const r = (size / 2) - 10;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const dash = (pct / 100) * circ;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgb(var(--c-border))" strokeWidth="8" />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={c} strokeWidth="8"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.6s ease' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black text-[rgb(var(--c-text))]" style={{ color: c }}>{value}</span>
          {sublabel && <span className="text-[9px] text-[rgb(var(--c-muted))]">{sublabel}</span>}
        </div>
      </div>
      {label && <p className="text-xs font-semibold text-[rgb(var(--c-muted))] text-center">{label}</p>}
    </div>
  );
}

// ── SensorGauge ───────────────────────────────────────────────────
export function SensorGauge({ value, min = 0, max = 100, label, unit, thresholds = { low: 25, high: 75 }, color }) {
  const pct = ((value - min) / (max - min)) * 100;
  const autoColor = color || (value < thresholds.low ? 'red' : value > thresholds.high ? 'amber' : 'green');
  const colors = { green: '#22c55e', amber: '#f59e0b', red: '#ef4444', blue: '#3b82f6' };
  const c = colors[autoColor] || colors.green;
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 text-center">
      <p className="text-[10px] font-semibold text-[rgb(var(--c-muted))] uppercase mb-3">{label}</p>
      <div className="relative mx-auto w-24">
        <svg viewBox="0 0 100 60" className="w-full">
          <path d="M 10 55 A 40 40 0 0 1 90 55" fill="none" stroke="rgb(var(--c-border))" strokeWidth="8" strokeLinecap="round" />
          <path d="M 10 55 A 40 40 0 0 1 90 55" fill="none" stroke={c} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={`${(pct / 100) * 125.6} 125.6`} />
          <text x="50" y="52" textAnchor="middle" fontSize="16" fontWeight="900" fill={c}>{value}</text>
        </svg>
        <p className="text-[9px] text-[rgb(var(--c-muted))] -mt-1">{unit}</p>
      </div>
      <div className="flex justify-between text-[8px] text-[rgb(var(--c-muted))] mt-1"><span>{min}</span><span>{max}</span></div>
    </div>
  );
}

// ── AuditLogEntry ─────────────────────────────────────────────────
export function AuditLogEntry({ entry }) {
  const actionColors = { create: 'green', update: 'blue', delete: 'red', login: 'teal', export: 'purple', import: 'amber', approve: 'green', reject: 'red' };
  const color = actionColors[entry.action] || 'gray';
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-[rgb(var(--c-border))] last:border-0 hover:bg-[rgb(var(--c-bg))] px-2 rounded-lg transition">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-${color}-100 text-${color}-600 dark:bg-${color}-900/30 dark:text-${color}-400 text-[9px] font-extrabold mt-0.5`}>
        {entry.action?.slice(0, 2).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-bold text-xs text-[rgb(var(--c-text))] truncate">{entry.user}</span>
          <Badge color={color} size="xs">{entry.action}</Badge>
          {entry.module && <Badge color="gray" size="xs">{entry.module}</Badge>}
        </div>
        <p className="text-[10px] text-[rgb(var(--c-muted))] truncate">{entry.description}</p>
        {entry.changes && <p className="text-[9px] font-mono text-[rgb(var(--c-muted))] mt-0.5 truncate">{entry.changes}</p>}
      </div>
      <div className="text-right shrink-0">
        <p className="text-[9px] text-[rgb(var(--c-muted))]">{entry.time}</p>
        {entry.ip && <p className="text-[8px] font-mono text-[rgb(var(--c-muted))]">{entry.ip}</p>}
      </div>
    </div>
  );
}

// ── WeatherWidget ─────────────────────────────────────────────────
export function WeatherWidget({ data }) {
  if (!data) return <div className="animate-pulse h-24 bg-[rgb(var(--c-bg))] rounded-2xl" />;
  const icons = { sunny: '☀️', cloudy: '☁️', rainy: '🌧️', stormy: '⛈️', partly_cloudy: '⛅', foggy: '🌫️' };
  return (
    <div className="bg-gradient-to-br from-blue-500 to-blue-700 dark:from-blue-800 dark:to-blue-900 rounded-2xl p-4 text-white">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-3xl font-black">{data.temp}°C</p>
          <p className="text-sm opacity-90 capitalize">{data.condition?.replace('_',' ')}</p>
          <p className="text-xs opacity-70 mt-0.5">{data.location}</p>
        </div>
        <span className="text-4xl">{icons[data.condition] || '🌤️'}</span>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/20 text-[10px]">
        <div><p className="opacity-70">Humidity</p><p className="font-bold">{data.humidity}%</p></div>
        <div><p className="opacity-70">Wind</p><p className="font-bold">{data.wind} km/h</p></div>
        <div><p className="opacity-70">Rainfall</p><p className="font-bold">{data.rainfall ?? 0} mm</p></div>
      </div>
    </div>
  );
}

// ── FinancialSummaryWidget ─────────────────────────────────────────
export function FinancialSummaryWidget({ income, expense, currency = '$' }) {
  const net = income - expense;
  const margin = income > 0 ? ((net / income) * 100).toFixed(1) : 0;
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
      <div className="flex justify-between items-start mb-3">
        <p className="text-xs font-bold text-[rgb(var(--c-muted))]">Financial Summary</p>
        <Badge color={net >= 0 ? 'green' : 'red'} size="xs">{margin}% margin</Badge>
      </div>
      <div className="space-y-2">
        {[['Revenue', income, 'green'], ['Expenses', expense, 'red'], ['Net Profit', net, net >= 0 ? 'green' : 'red']].map(([l, v, c]) => (
          <div key={l} className="flex justify-between items-center">
            <span className="text-xs text-[rgb(var(--c-muted))]">{l}</span>
            <span className={`text-sm font-extrabold ${c === 'green' ? 'text-green-600' : 'text-red-500'}`}>{currency}{Number(v||0).toLocaleString()}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 h-2 bg-[rgb(var(--c-border))] rounded-full overflow-hidden">
        <div className="h-full bg-green-500 rounded-full" style={{ width: `${Math.min(100, income > 0 ? (net/income)*100 : 0)}%` }} />
      </div>
    </div>
  );
}

// ── ChecklistWidget ───────────────────────────────────────────────
export function ChecklistWidget({ title, items = [], onToggle }) {
  const done = items.filter(i => i.done).length;
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
      <div className="flex justify-between items-center mb-3">
        <p className="text-xs font-bold text-[rgb(var(--c-text))]">{title}</p>
        <span className="text-[10px] text-[rgb(var(--c-muted))]">{done}/{items.length}</span>
      </div>
      <ProgressBar value={done} max={items.length || 1} color={done === items.length ? 'green' : 'blue'} height="h-1.5" className="mb-3" />
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {items.map((item, i) => (
          <label key={i} className="flex items-center gap-2.5 cursor-pointer group">
            <input type="checkbox" checked={item.done} onChange={() => onToggle?.(i)} className="accent-green-600 w-3.5 h-3.5 rounded" />
            <span className={`text-xs transition ${item.done ? 'line-through text-[rgb(var(--c-muted))]' : 'text-[rgb(var(--c-text))] group-hover:text-green-600'}`}>{item.label}</span>
            {item.priority === 'high' && !item.done && <span className="ml-auto text-[9px] text-red-500 font-bold">!</span>}
          </label>
        ))}
      </div>
    </div>
  );
}

// ── TrendIndicator ────────────────────────────────────────────────
export function TrendIndicator({ current, previous, label, format = (v) => v, invertColors = false }) {
  const diff = current - previous;
  const pct = previous !== 0 ? ((diff / Math.abs(previous)) * 100).toFixed(1) : 0;
  const isPositive = diff > 0;
  const isGood = invertColors ? !isPositive : isPositive;
  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-lg ${isGood ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
        <span>{isPositive ? '↑' : '↓'}</span>
        <span>{Math.abs(pct)}%</span>
      </div>
      {label && <span className="text-[10px] text-[rgb(var(--c-muted))]">{label}</span>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// v11 MERIDIAN COMPONENTS
// ══════════════════════════════════════════════════════════════════

// ── DualRingGauge ─────────────────────────────────────────────────
export function DualRingGauge({ inner, outer, label, size = 140 }) {
  const makeArc = (pct, r, strokeW, color) => {
    const circ = 2 * Math.PI * r;
    const dash = Math.min(pct / 100, 1) * circ;
    return { circ, dash, r, color, strokeW };
  };
  const a1 = makeArc(inner.value, (size/2)-10, 8, inner.color || '#22c55e');
  const a2 = makeArc(outer.value, (size/2)-22, 6, outer.color || '#3b82f6');
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {[a1, a2].map((a, i) => (
            <g key={i}>
              <circle cx={size/2} cy={size/2} r={a.r} fill="none" stroke="rgb(var(--c-border))" strokeWidth={a.strokeW} />
              <circle cx={size/2} cy={size/2} r={a.r} fill="none" stroke={a.color} strokeWidth={a.strokeW}
                strokeDasharray={`${a.dash} ${a.circ}`} strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 0.8s ease' }} />
            </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs font-black text-[rgb(var(--c-text))]">{inner.value}%</span>
          <span className="text-[8px] text-[rgb(var(--c-muted))]">{inner.label}</span>
        </div>
      </div>
      <div className="flex gap-4 text-[9px]">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a1.color }}/>{inner.label}: {inner.value}%</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a2.color }}/>{outer.label}: {outer.value}%</span>
      </div>
    </div>
  );
}

// ── LiveFeed ──────────────────────────────────────────────────────
export function LiveFeed({ items = [], title = 'Live Feed', maxHeight = 320 }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, 6);
  const typeIcon = { alert:'🚨', info:'ℹ️', success:'✅', warning:'⚠️', sensor:'📡', harvest:'🌾', pest:'🐛', financial:'💰', task:'✅', weather:'🌤️' };
  const typeColor = { alert:'border-red-200 bg-red-50/50 dark:bg-red-900/5', warning:'border-amber-200 bg-amber-50/50 dark:bg-amber-900/5', success:'border-green-200 bg-green-50/50 dark:bg-green-900/5', info:'border-blue-100 bg-blue-50/50 dark:bg-blue-900/5', sensor:'border-teal-100 bg-teal-50/50 dark:bg-teal-900/5' };
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[rgb(var(--c-border))]">
        <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/><p className="text-xs font-extrabold text-[rgb(var(--c-text))]">{title}</p></div>
        <LiveBadge label={`${items.length} events`} color="green" />
      </div>
      <div className="divide-y divide-[rgb(var(--c-border))]" style={{ maxHeight, overflowY: 'auto' }}>
        {shown.map((item, i) => (
          <div key={i} className={`flex items-start gap-3 px-4 py-2.5 hover:bg-[rgb(var(--c-bg))] transition ${typeColor[item.type] || ''}`}>
            <span className="text-base shrink-0 mt-0.5">{typeIcon[item.type] || '📌'}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[rgb(var(--c-text))] truncate">{item.message}</p>
              {item.detail && <p className="text-[9px] text-[rgb(var(--c-muted))] truncate mt-0.5">{item.detail}</p>}
            </div>
            <span className="text-[9px] text-[rgb(var(--c-muted))] shrink-0 whitespace-nowrap">{item.time}</span>
          </div>
        ))}
        {items.length === 0 && <p className="text-center py-8 text-sm text-[rgb(var(--c-muted))]">No events yet</p>}
      </div>
      {items.length > 6 && (
        <button onClick={() => setExpanded(!expanded)} className="w-full py-2 text-[10px] font-bold text-green-600 hover:bg-[rgb(var(--c-bg))] transition border-t border-[rgb(var(--c-border))]">
          {expanded ? 'Show less' : `Show ${items.length - 6} more events`}
        </button>
      )}
    </div>
  );
}

// ── SwipeCard ─────────────────────────────────────────────────────
export function SwipeCard({ cards = [], className = '' }) {
  const [idx, setIdx] = useState(0);
  if (!cards.length) return null;
  const card = cards[idx];
  return (
    <div className={`bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 ${className}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">{card.header}</div>
        <div className="flex items-center gap-1">
          <button onClick={() => setIdx(i => Math.max(0, i-1))} disabled={idx===0} className="w-6 h-6 rounded-lg flex items-center justify-center text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] disabled:opacity-30 transition text-xs">‹</button>
          <span className="text-[9px] text-[rgb(var(--c-muted))] w-10 text-center">{idx+1}/{cards.length}</span>
          <button onClick={() => setIdx(i => Math.min(cards.length-1, i+1))} disabled={idx===cards.length-1} className="w-6 h-6 rounded-lg flex items-center justify-center text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))] disabled:opacity-30 transition text-xs">›</button>
        </div>
      </div>
      {card.content}
      <div className="flex gap-1 justify-center mt-3">{cards.map((_,i) => <span key={i} className={`h-1.5 rounded-full transition-all ${i===idx?'w-4 bg-green-500':'w-1.5 bg-[rgb(var(--c-border))]'}`}/>)}</div>
    </div>
  );
}

// ── PriorityMatrix ────────────────────────────────────────────────
export function PriorityMatrix({ items = [], onMove }) {
  const quadrants = [
    { key:'do_now',    label:'Do Now',       desc:'Urgent & Important',     color:'bg-red-50 dark:bg-red-900/10 border-red-200',    badge:'red'    },
    { key:'schedule',  label:'Schedule',     desc:'Not Urgent & Important', color:'bg-blue-50 dark:bg-blue-900/10 border-blue-200',  badge:'blue'   },
    { key:'delegate',  label:'Delegate',     desc:'Urgent & Not Important', color:'bg-amber-50 dark:bg-amber-900/10 border-amber-200', badge:'amber' },
    { key:'eliminate', label:'Eliminate',    desc:'Not Urgent & Not Imp.',  color:'bg-gray-50 dark:bg-gray-900/10 border-gray-200',  badge:'gray'   },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {quadrants.map(q => (
        <div key={q.key} className={`rounded-2xl border p-3 min-h-32 ${q.color}`}>
          <div className="flex items-center gap-1.5 mb-2">
            <Badge color={q.badge} size="xs">{q.label}</Badge>
            <span className="text-[9px] text-[rgb(var(--c-muted))]">{q.desc}</span>
          </div>
          <div className="space-y-1.5">
            {items.filter(i => i.quadrant === q.key).map(item => (
              <div key={item.id} className="flex items-center gap-2 bg-[rgb(var(--c-surface))] rounded-xl px-2.5 py-1.5 text-[10px] font-medium shadow-sm">
                <span className="flex-1 truncate">{item.label}</span>
                <button onClick={() => onMove?.(item)} className="text-[rgb(var(--c-muted))] hover:text-green-600 shrink-0">⇄</button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── GanttMini ─────────────────────────────────────────────────────
export function GanttMini({ tasks = [], startDate, endDate }) {
  const start = new Date(startDate || Date.now());
  const end = new Date(endDate || Date.now() + 30*86400000);
  const totalMs = end - start;
  return (
    <div className="overflow-x-auto">
      <div className="min-w-96 space-y-2">
        {tasks.map((task, i) => {
          const ts = new Date(task.start);
          const te = new Date(task.end);
          const left = Math.max(0, ((ts - start) / totalMs) * 100);
          const width = Math.min(100 - left, ((te - ts) / totalMs) * 100);
          const colors = { green:'bg-green-500', blue:'bg-blue-500', amber:'bg-amber-500', red:'bg-red-500', purple:'bg-purple-500', teal:'bg-teal-500' };
          const barColor = colors[task.color] || colors.green;
          return (
            <div key={i} className="flex items-center gap-3">
              <span className="text-[10px] font-semibold text-[rgb(var(--c-muted))] w-28 shrink-0 truncate">{task.label}</span>
              <div className="flex-1 bg-[rgb(var(--c-bg))] rounded-full h-5 relative">
                <div className={`absolute h-full rounded-full ${barColor} transition-all flex items-center px-2`}
                  style={{ left: `${left}%`, width: `${Math.max(width, 2)}%` }}>
                  <span className="text-[8px] font-bold text-white truncate">{task.label}</span>
                </div>
              </div>
              <Badge color={task.status === 'done' ? 'green' : task.status === 'active' ? 'blue' : 'gray'} size="xs">{task.status}</Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── NutrientRadar ─────────────────────────────────────────────────
export function NutrientRadar({ data = [], className = '' }) {
  // data: [{ name, value, max, unit, status }]
  const optimal = data.filter(d => d.status === 'optimal').length;
  const total = data.length;
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-[rgb(var(--c-text))]">Nutrient Profile</p>
        <Badge color={optimal === total ? 'green' : optimal >= total*0.7 ? 'blue' : 'amber'} size="xs">{optimal}/{total} optimal</Badge>
      </div>
      {data.map(n => {
        const pct = Math.min(100, (n.value / (n.max || 100)) * 100);
        const barColor = n.status === 'optimal' ? 'bg-green-500' : n.status === 'critical' ? 'bg-red-500' : 'bg-amber-500';
        const textColor = n.status === 'optimal' ? 'text-green-600' : n.status === 'critical' ? 'text-red-500' : 'text-amber-600';
        return (
          <div key={n.name}>
            <div className="flex justify-between items-center text-[10px] mb-0.5">
              <span className="font-semibold text-[rgb(var(--c-text))]">{n.name}</span>
              <span className={`font-extrabold ${textColor}`}>{n.value} <span className="text-[rgb(var(--c-muted))] font-normal">{n.unit}</span></span>
            </div>
            <div className="h-2 bg-[rgb(var(--c-border))] rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── StockTicker ───────────────────────────────────────────────────
export function StockTicker({ items = [] }) {
  return (
    <div className="overflow-hidden bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl py-1.5">
      <div className="flex items-center gap-8 px-4 overflow-x-auto no-scrollbar">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-extrabold text-[rgb(var(--c-text))]">{item.name}</span>
            <span className="text-sm font-black">{item.price}</span>
            <span className={`text-[10px] font-bold flex items-center gap-0.5 ${item.change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {item.change >= 0 ? '▲' : '▼'}{Math.abs(item.change)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CropHealthCard ────────────────────────────────────────────────
export function CropHealthCard({ field, onClick }) {
  const healthColor = field.health >= 80 ? 'text-green-600' : field.health >= 60 ? 'text-amber-500' : 'text-red-500';
  const healthBg = field.health >= 80 ? 'bg-green-50 dark:bg-green-900/10' : field.health >= 60 ? 'bg-amber-50 dark:bg-amber-900/10' : 'bg-red-50 dark:bg-red-900/10';
  return (
    <div onClick={onClick} className={`${healthBg} border border-[rgb(var(--c-border))] rounded-2xl p-4 cursor-pointer hover:shadow-md transition group`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-extrabold text-sm text-[rgb(var(--c-text))] group-hover:text-green-600 transition">{field.name}</p>
          <p className="text-[10px] text-[rgb(var(--c-muted))]">{field.crop || 'No crop'} · {field.size} ha</p>
        </div>
        <div className={`text-2xl font-black ${healthColor}`}>{field.health}<span className="text-sm">%</span></div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-[9px]">
        {[['💧', field.moisture + '%', 'Moisture'], ['🌡', field.temp + '°C', 'Soil Temp'], ['🧪', 'pH ' + field.ph, 'Soil pH']].map(([icon, val, lbl]) => (
          <div key={lbl} className="bg-[rgb(var(--c-surface))]/80 rounded-xl p-1.5 text-center">
            <p className="text-base">{icon}</p>
            <p className="font-extrabold text-[rgb(var(--c-text))]">{val}</p>
            <p className="text-[rgb(var(--c-muted))]">{lbl}</p>
          </div>
        ))}
      </div>
      {field.alert && <div className="mt-2 flex items-center gap-1 text-[9px] font-bold text-red-600 bg-red-100 dark:bg-red-900/20 px-2 py-1 rounded-lg"><span>⚠️</span>{field.alert}</div>}
    </div>
  );
}

// ── DocumentCard ──────────────────────────────────────────────────
export function DocumentCard({ doc, onView, onDownload, onDelete }) {
  const icons = { pdf:'📄', xlsx:'📊', csv:'📋', docx:'📝', jpg:'🖼️', png:'🖼️', zip:'📦' };
  const ext = doc.name?.split('.').pop()?.toLowerCase() || 'file';
  return (
    <div className="flex items-center gap-3 p-3 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl hover:border-green-300 hover:shadow-sm transition group">
      <div className="w-9 h-9 rounded-xl bg-[rgb(var(--c-bg))] flex items-center justify-center text-xl shrink-0">{icons[ext] || '📄'}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-[rgb(var(--c-text))] truncate">{doc.name}</p>
        <p className="text-[9px] text-[rgb(var(--c-muted))]">{doc.size} · {doc.uploadedAt} · {doc.uploadedBy}</p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
        {onView && <button onClick={() => onView(doc)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-600 text-xs" title="View">👁</button>}
        {onDownload && <button onClick={() => onDownload(doc)} className="p-1.5 hover:bg-green-50 rounded-lg text-green-600 text-xs" title="Download">⬇</button>}
        {onDelete && <button onClick={() => onDelete(doc)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 text-xs" title="Delete">🗑</button>}
      </div>
    </div>
  );
}

// ── PhonePreview ──────────────────────────────────────────────────
export function PhonePreview({ children, title = 'Preview' }) {
  return (
    <div className="flex flex-col items-center">
      <p className="text-[10px] text-[rgb(var(--c-muted))] mb-2 font-bold">{title}</p>
      <div className="w-48 bg-gray-900 rounded-[2rem] p-2 shadow-2xl">
        <div className="bg-[rgb(var(--c-surface))] rounded-[1.5rem] overflow-hidden" style={{ minHeight: 280 }}>
          <div className="bg-gray-900 h-6 flex items-center justify-center">
            <div className="w-16 h-1.5 bg-gray-700 rounded-full"/>
          </div>
          <div className="p-2 text-[10px]">{children}</div>
        </div>
      </div>
    </div>
  );
}

// ── WaterflowDiagram ──────────────────────────────────────────────
export function WaterflowDiagram({ sources = [], usage = [] }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-[10px] font-extrabold text-blue-600 uppercase mb-2">💧 Water Sources</p>
          <div className="space-y-1.5">
            {sources.map(s => (
              <div key={s.name} className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0"/>
                <span className="flex-1 text-[rgb(var(--c-text))]">{s.name}</span>
                <span className="font-bold text-blue-600">{s.volume}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-extrabold text-teal-600 uppercase mb-2">🌱 Usage by Area</p>
          <div className="space-y-1.5">
            {usage.map(u => (
              <div key={u.name}>
                <div className="flex justify-between text-[10px] mb-0.5">
                  <span className="text-[rgb(var(--c-text))]">{u.name}</span>
                  <span className="font-bold">{u.pct}%</span>
                </div>
                <div className="h-1.5 bg-[rgb(var(--c-border))] rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: `${u.pct}%` }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── AlertRuleBadge ────────────────────────────────────────────────
export function AlertRuleBadge({ rule }) {
  const catColors = { financial:'green', weather:'blue', pest:'red', equipment:'amber', sensor:'teal', market:'purple', compliance:'orange' };
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl">
      <span className={`w-1.5 h-1.5 rounded-full ${rule.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}/>
      <Badge color={catColors[rule.category] || 'gray'} size="xs">{rule.category}</Badge>
      <span className="text-[10px] font-semibold text-[rgb(var(--c-text))]">{rule.name}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// V12 HORIZON — NEW ADVANCED UI COMPONENTS
// ═══════════════════════════════════════════════════════════════

// ── KPICard: Large metric card with sparkline and trend ─────────
export function KPICard({ title, value, unit, trend, trendValue, sparkData = [], color = 'green', icon, subtitle, onClick }) {
  const colorMap = {
    green: 'from-green-500 to-emerald-600',
    blue: 'from-blue-500 to-indigo-600',
    teal: 'from-teal-500 to-cyan-600',
    amber: 'from-amber-500 to-orange-600',
    red: 'from-red-500 to-rose-600',
    purple: 'from-purple-500 to-violet-600',
  };
  const isPositive = trend === 'up';
  return (
    <div onClick={onClick} className={`bg-gradient-to-br ${colorMap[color] || colorMap.green} rounded-2xl p-5 text-white relative overflow-hidden ${onClick ? 'cursor-pointer hover:scale-[1.02] transition-transform' : ''}`}>
      <div className="absolute inset-0 bg-black/10 rounded-2xl" />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div>
            {icon && <span className="text-3xl mb-2 block">{icon}</span>}
            <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">{title}</p>
          </div>
          {trendValue && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${isPositive ? 'bg-white/20' : 'bg-red-500/30'}`}>
              <span>{isPositive ? '↑' : '↓'}</span>
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <p className="text-3xl font-black tracking-tight">{value}<span className="text-lg font-semibold opacity-70 ml-1">{unit}</span></p>
        {subtitle && <p className="text-white/70 text-xs mt-1">{subtitle}</p>}
        {sparkData.length > 0 && (
          <div className="flex items-end gap-0.5 mt-3 h-8">
            {sparkData.map((v, i) => {
              const max = Math.max(...sparkData);
              const pct = max > 0 ? (v / max) * 100 : 0;
              return <div key={i} className="flex-1 bg-white/30 rounded-sm transition-all" style={{ height: `${pct}%` }} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── DataTable: Advanced sortable, filterable table ──────────────
export function DataTable({ columns = [], rows = [], onRowClick, emptyMessage = 'No data', className = '', stickyHeader = false }) {
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [filter, setFilter] = useState('');

  const filtered = rows.filter(r =>
    !filter || Object.values(r).some(v => String(v).toLowerCase().includes(filter.toLowerCase()))
  );

  const sorted = sortCol ? [...filtered].sort((a, b) => {
    const av = a[sortCol], bv = b[sortCol];
    const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === 'asc' ? cmp : -cmp;
  }) : filtered;

  const handleSort = (key) => {
    if (sortCol === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(key); setSortDir('asc'); }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {rows.length > 6 && (
        <div className="flex justify-end">
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter table…"
            className="text-xs px-3 py-1.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 w-48" />
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border border-[rgb(var(--c-border))]">
        <table className="w-full text-xs">
          <thead className={`${stickyHeader ? 'sticky top-0 z-10' : ''} bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]`}>
            <tr>
              {columns.map(col => (
                <th key={col.key} onClick={() => col.sortable !== false && handleSort(col.key)}
                  className={`px-3 py-2.5 text-left font-extrabold text-[9px] uppercase tracking-wider text-[rgb(var(--c-muted))] whitespace-nowrap ${col.sortable !== false ? 'cursor-pointer hover:text-[rgb(var(--c-text))] select-none' : ''}`}
                  style={{ width: col.width }}>
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable !== false && sortCol === col.key && <span>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgb(var(--c-border))]">
            {sorted.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-[rgb(var(--c-muted))]">{emptyMessage}</td></tr>
            ) : sorted.map((row, i) => (
              <tr key={i} onClick={() => onRowClick?.(row)}
                className={`hover:bg-[rgb(var(--c-bg))] transition ${onRowClick ? 'cursor-pointer' : ''} ${row._highlight ? 'bg-amber-50/20' : ''} ${row._danger ? 'bg-red-50/20' : ''}`}>
                {columns.map(col => (
                  <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[9px] text-[rgb(var(--c-muted))] text-right">{sorted.length} of {rows.length} rows{filter && ` (filtered)`}</p>
    </div>
  );
}

// ── TimelineEvent: Vertical timeline item ──────────────────────
export function TimelineEvent({ icon, title, subtitle, time, color = 'blue', children, last = false }) {
  const dotColors = { blue: 'bg-blue-500', green: 'bg-green-500', amber: 'bg-amber-500', red: 'bg-red-500', teal: 'bg-teal-500', purple: 'bg-purple-500', gray: 'bg-gray-400' };
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className={`w-8 h-8 rounded-xl ${dotColors[color] || dotColors.blue} flex items-center justify-center text-white text-sm shadow-sm shrink-0 z-10`}>{icon}</div>
        {!last && <div className="w-0.5 bg-[rgb(var(--c-border))] flex-1 mt-1 min-h-4" />}
      </div>
      <div className="flex-1 pb-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-extrabold text-sm leading-tight">{title}</p>
            {subtitle && <p className="text-xs text-[rgb(var(--c-muted))] mt-0.5">{subtitle}</p>}
          </div>
          {time && <span className="text-[9px] text-[rgb(var(--c-muted))] shrink-0 whitespace-nowrap">{time}</span>}
        </div>
        {children && <div className="mt-2">{children}</div>}
      </div>
    </div>
  );
}

// ── RiskBadge: Color-coded risk level indicator ─────────────────
export function RiskBadge({ level }) {
  const map = {
    critical: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: '🔴 Critical' },
    high:     { color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400', label: '🟠 High' },
    medium:   { color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', label: '🟡 Medium' },
    low:      { color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', label: '🟢 Low' },
    info:     { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', label: '🔵 Info' },
  };
  const m = map[level] || map.info;
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${m.color}`}>{m.label}</span>;
}

// ── ScoreGauge: Circular score gauge ───────────────────────────
export function ScoreGauge({ score, max = 100, label, size = 100, color = '#22c55e' }) {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const dash = (score / max) * circ;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgb(var(--c-border))" strokeWidth="6"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`} style={{transition:'stroke-dasharray 0.8s ease'}}/>
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontSize={size/5} fontWeight="900" fill="currentColor">{score}</text>
        <text x="50%" y="68%" dominantBaseline="middle" textAnchor="middle" fontSize={size/10} fill="rgb(var(--c-muted))">/{max}</text>
      </svg>
      {label && <p className="text-xs font-semibold text-center">{label}</p>}
    </div>
  );
}

// ── ActivityFeed: Compact scrollable activity list ──────────────
export function ActivityFeed({ items = [], maxHeight = '280px' }) {
  const typeIcons = {
    harvest: '🌾', planting: '🌱', spray: '💊', irrigation: '💧',
    alert: '🚨', task: '✅', sale: '💰', sensor: '📡', drone: '🚁',
    weather: '🌤️', report: '📄', login: '👤', system: '⚙️', default: '📋'
  };
  return (
    <div style={{ maxHeight }} className="overflow-y-auto space-y-0 divide-y divide-[rgb(var(--c-border))]">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-3 py-2.5 hover:bg-[rgb(var(--c-bg))] px-1 rounded transition">
          <span className="text-lg shrink-0 mt-0.5">{typeIcons[item.type] || typeIcons.default}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate">{item.title}</p>
            {item.detail && <p className="text-[9px] text-[rgb(var(--c-muted))] truncate">{item.detail}</p>}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[9px] text-[rgb(var(--c-muted))] whitespace-nowrap">{item.time}</p>
            {item.badge && <Badge color={item.badgeColor || 'gray'} size="xs">{item.badge}</Badge>}
          </div>
        </div>
      ))}
      {items.length === 0 && <p className="text-center text-[rgb(var(--c-muted))] py-6 text-xs">No activity</p>}
    </div>
  );
}

// ── MetricRow: Horizontal KPI comparison row ────────────────────
export function MetricRow({ label, value, target, unit = '', inverse = false, className = '' }) {
  const pct = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  const good = inverse ? value <= target : value >= target;
  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-[rgb(var(--c-muted))]">{label}</span>
        <div className="flex items-center gap-2">
          <span className={`font-extrabold ${good ? 'text-green-600' : 'text-amber-500'}`}>{typeof value === 'number' ? value.toLocaleString() : value}{unit}</span>
          <span className="text-[rgb(var(--c-muted))]">/ {typeof target === 'number' ? target.toLocaleString() : target}{unit}</span>
        </div>
      </div>
      <ProgressBar value={pct} max={100} color={good ? 'green' : pct > 60 ? 'amber' : 'red'} height="h-1.5" />
    </div>
  );
}

// ── FilterChips: Horizontal filter pills ───────────────────────
export function FilterChips({ options = [], active, onChange, className = '' }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map(opt => (
        <button key={opt.value} onClick={() => onChange(opt.value)}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition ${active === opt.value ? 'bg-green-600 text-white shadow-sm' : 'bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-green-400'}`}>
          {opt.icon && <span className="mr-1">{opt.icon}</span>}{opt.label}
          {opt.count !== undefined && <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] ${active === opt.value ? 'bg-white/20' : 'bg-[rgb(var(--c-border))]'}`}>{opt.count}</span>}
        </button>
      ))}
    </div>
  );
}

// ── DetailPanel: Slide-in side detail panel ─────────────────────
export function DetailPanel({ isOpen, onClose, title, subtitle, children, width = '480px' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[rgb(var(--c-surface))] shadow-2xl flex flex-col overflow-hidden" style={{ width: '100%', maxWidth: width }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-[rgb(var(--c-border))] shrink-0">
          <div>
            <h3 className="font-extrabold text-base">{title}</h3>
            {subtitle && <p className="text-xs text-[rgb(var(--c-muted))]">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[rgb(var(--c-bg))] rounded-xl text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition text-xl">✕</button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

// ── CommandPalette: Spotlight-style search ──────────────────────
export function CommandPalette({ isOpen, onClose, items = [] }) {
  const [q, setQ] = useState('');
  if (!isOpen) return null;
  const filtered = q ? items.filter(i => i.label.toLowerCase().includes(q.toLowerCase()) || i.category?.toLowerCase().includes(q.toLowerCase())) : items.slice(0, 8);
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[rgb(var(--c-surface))] rounded-2xl shadow-2xl border border-[rgb(var(--c-border))] w-full max-w-lg overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[rgb(var(--c-border))]">
          <span className="text-[rgb(var(--c-muted))]">🔍</span>
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search pages, actions, reports…"
            className="flex-1 bg-transparent text-sm focus:outline-none" />
          <kbd className="text-[9px] px-1.5 py-0.5 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded text-[rgb(var(--c-muted))]">ESC</kbd>
        </div>
        <div className="max-h-64 overflow-y-auto divide-y divide-[rgb(var(--c-border))]">
          {filtered.map((item, i) => (
            <button key={i} onClick={() => { item.action?.(); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[rgb(var(--c-bg))] transition text-left">
              <span className="text-lg shrink-0">{item.icon || '📄'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{item.label}</p>
                {item.category && <p className="text-[9px] text-[rgb(var(--c-muted))]">{item.category}</p>}
              </div>
              {item.shortcut && <kbd className="text-[9px] px-1.5 py-0.5 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded text-[rgb(var(--c-muted))] shrink-0">{item.shortcut}</kbd>}
            </button>
          ))}
          {filtered.length === 0 && <p className="text-center py-6 text-[rgb(var(--c-muted))] text-sm">No results for "{q}"</p>}
        </div>
      </div>
    </div>
  );
}

// ── ConfirmModal: Confirmation dialog with consequences ─────────
export function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false, consequences = [] }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[rgb(var(--c-surface))] rounded-2xl shadow-2xl border border-[rgb(var(--c-border))] w-full max-w-md p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${danger ? 'bg-red-100 dark:bg-red-900/30' : 'bg-amber-100 dark:bg-amber-900/30'}`}>{danger ? '🗑️' : '⚠️'}</div>
          <div>
            <h3 className="font-extrabold text-base">{title}</h3>
            <p className="text-sm text-[rgb(var(--c-muted))] mt-1">{message}</p>
          </div>
        </div>
        {consequences.length > 0 && (
          <div className={`p-3 rounded-xl mb-4 text-xs space-y-1 ${danger ? 'bg-red-50 dark:bg-red-900/10 border border-red-200' : 'bg-amber-50 dark:bg-amber-900/10 border border-amber-200'}`}>
            <p className="font-bold mb-1">This action will:</p>
            {consequences.map((c, i) => <p key={i} className="text-[rgb(var(--c-muted))]">• {c}</p>)}
          </div>
        )}
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">Cancel</button>
          <button onClick={() => { onConfirm(); onClose(); }}
            className={`px-4 py-2 text-sm font-extrabold rounded-xl text-white transition ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── WizardStep: Multi-step wizard navigator ─────────────────────
export function WizardSteps({ steps = [], current = 0, onChange }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => (
        <React.Fragment key={i}>
          <button onClick={() => i <= current && onChange?.(i)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl transition text-xs font-semibold ${i === current ? 'bg-green-600 text-white' : i < current ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 cursor-pointer' : 'text-[rgb(var(--c-muted))] cursor-not-allowed'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${i === current ? 'bg-white/30' : i < current ? 'bg-green-600 text-white' : 'bg-[rgb(var(--c-border))]'}`}>
              {i < current ? '✓' : i + 1}
            </span>
            <span className="hidden sm:block">{step}</span>
          </button>
          {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${i < current ? 'bg-green-400' : 'bg-[rgb(var(--c-border))]'}`} />}
        </React.Fragment>
      ))}
    </div>
  );
}

// ── SplitPane: Two-panel layout component ──────────────────────
export function SplitPane({ left, right, leftWidth = '40%' }) {
  return (
    <div className="grid gap-5" style={{ gridTemplateColumns: `${leftWidth} 1fr` }}>
      <div>{left}</div>
      <div>{right}</div>
    </div>
  );
}

// ── QuickAction: Prominent CTA button with icon ─────────────────
export function QuickAction({ icon, label, sublabel, onClick, color = 'green', disabled = false }) {
  const colors = {
    green: 'border-green-200 hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/10',
    blue: 'border-blue-200 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10',
    amber: 'border-amber-200 hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/10',
    red: 'border-red-200 hover:border-red-400 hover:bg-red-50 dark:hover:bg-red-900/10',
  };
  return (
    <button onClick={onClick} disabled={disabled}
      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition text-center ${disabled ? 'opacity-40 cursor-not-allowed border-[rgb(var(--c-border))]' : colors[color] || colors.green}`}>
      <span className="text-3xl">{icon}</span>
      <div>
        <p className="font-extrabold text-xs">{label}</p>
        {sublabel && <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5">{sublabel}</p>}
      </div>
    </button>
  );
}
