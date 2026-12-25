'use client';

interface ProductVisualProps {
  category: 'iphone' | 'macbook' | 'ipad' | 'watch' | 'audio' | 'accessories';
  variant: string;
  name?: string;
}

function resolveFinish(variant: string): { body: string; accent: string; stroke: string } {
  const v = variant.toLowerCase();
  if (v.includes('sa mạc') || v.includes('desert') || v.includes('vàng') || v.includes('gold') || v.includes('starlight')) {
    return { body: '#cbb396', accent: '#b39878', stroke: '#9b8162' };
  }
  if (v.includes('đen') || v.includes('black') || v.includes('midnight') || v.includes('space')) {
    return { body: '#2c313a', accent: '#1e2229', stroke: '#111827' };
  }
  if (v.includes('xanh lá') || v.includes('green') || v.includes('teal')) {
    return { body: '#4f8f82', accent: '#3d7469', stroke: '#2c5850' };
  }
  if (v.includes('xanh') || v.includes('blue') || v.includes('ultramarine')) {
    return { body: '#4b6fa8', accent: '#38578a', stroke: '#294169' };
  }
  if (v.includes('hồng') || v.includes('pink')) {
    return { body: '#e5a4b4', accent: '#cf8799', stroke: '#b36b7d' };
  }
  if (v.includes('kem') || v.includes('cream') || v.includes('trắng') || v.includes('white')) {
    return { body: '#f1ede6', accent: '#e2dcd2', stroke: '#cbd5e1' };
  }
  // Default: Natural Titanium / Silver
  return { body: '#c7ccd4', accent: '#aeb5c0', stroke: '#94a3b8' };
}

export default function ProductVisual({ category, variant, name = '' }: ProductVisualProps) {
  const { body, accent, stroke } = resolveFinish(variant);
  const lowerName = name.toLowerCase();

  if (category === 'iphone') {
    return (
      <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
        {/* Back chassis */}
        <rect x="24" y="8" width="40" height="72" rx="9" fill={body} stroke={stroke} strokeWidth="1.5" />
        {/* Camera plateau */}
        <rect x="28" y="12" width="18" height="19" rx="5" fill={accent} stroke={stroke} strokeWidth="1" />
        {/* 3 Pro lenses */}
        <circle cx="33.5" cy="17.5" r="3.2" fill="#111827" stroke="#475569" strokeWidth="1" />
        <circle cx="33.5" cy="25.5" r="3.2" fill="#111827" stroke="#475569" strokeWidth="1" />
        <circle cx="41" cy="21.5" r="3.2" fill="#111827" stroke="#475569" strokeWidth="1" />
        <circle cx="41" cy="15.5" r="1.2" fill="#fef3c7" />
        {/* Subtle center emblem */}
        <circle cx="44" cy="48" r="3" fill={stroke} opacity="0.28" />
      </svg>
    );
  }

  if (category === 'macbook') {
    if (lowerName.includes('mini') || lowerName.includes('studio')) {
      return (
        <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
          <rect x="16" y="34" width="56" height="22" rx="5" fill={body} stroke={stroke} strokeWidth="1.5" />
          <rect x="22" y="56" width="44" height="3" rx="1.5" fill="#334155" />
          <circle cx="62" cy="45" r="1.5" fill="#10b981" />
          <rect x="26" y="43.5" width="6" height="3" rx="1" fill="#334155" />
          <rect x="35" y="43.5" width="6" height="3" rx="1" fill="#334155" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
        {/* Screen lid */}
        <rect x="14" y="18" width="60" height="40" rx="4" fill="#0f172a" stroke={stroke} strokeWidth="1.5" />
        <rect x="17.5" y="21.5" width="53" height="33" rx="1.5" fill="#1e3a5f" />
        <path d="M17.5 44 L70.5 28 L70.5 54.5 L17.5 54.5 Z" fill="#0369a1" opacity="0.45" />
        {/* Base deck */}
        <path d="M8 58 H80 L76 64 H12 Z" fill={body} stroke={stroke} strokeWidth="1.2" />
        <rect x="38" y="58" width="12" height="2" rx="1" fill={accent} />
      </svg>
    );
  }

  if (category === 'ipad') {
    return (
      <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
        <rect x="19" y="10" width="50" height="68" rx="6" fill={body} stroke={stroke} strokeWidth="1.5" />
        <rect x="23" y="14" width="42" height="60" rx="3" fill="#0f172a" />
        <rect x="25" y="16" width="38" height="56" rx="2" fill="#0c4a6e" />
        <circle cx="52" cy="36" r="14" fill="#38bdf8" opacity="0.25" />
        <circle cx="44" cy="12" r="1" fill="#94a3b8" />
      </svg>
    );
  }

  if (category === 'watch') {
    return (
      <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
        {/* Strap */}
        <rect x="33" y="8" width="22" height="18" rx="4" fill={accent} stroke={stroke} strokeWidth="1.2" />
        <rect x="33" y="62" width="22" height="18" rx="4" fill={accent} stroke={stroke} strokeWidth="1.2" />
        {/* Watch case */}
        <rect x="24" y="22" width="40" height="44" rx="11" fill={body} stroke={stroke} strokeWidth="1.5" />
        <rect x="28" y="26" width="32" height="36" rx="7" fill="#0f172a" />
        {/* Digital crown */}
        <rect x="64" y="34" width="3.5" height="9" rx="1.5" fill={stroke} />
        {/* Clean watch dial */}
        <circle cx="44" cy="44" r="10" stroke="#0369a1" strokeWidth="2" />
        <path d="M44 44 V38 M44 44 L49 46" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === 'audio') {
    if (lowerName.includes('marshall') || lowerName.includes('loa') || lowerName.includes('speaker')) {
      return (
        <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
          <rect x="14" y="22" width="60" height="44" rx="6" fill={body} stroke={stroke} strokeWidth="1.5" />
          <rect x="19" y="29" width="50" height="32" rx="3" fill="#1e293b" />
          <line x1="19" y1="36" x2="69" y2="36" stroke="#b39878" strokeWidth="1.5" />
          <circle cx="28" cy="25.5" r="1.5" fill="#b39878" />
          <circle cx="35" cy="25.5" r="1.5" fill="#b39878" />
          <circle cx="42" cy="25.5" r="1.5" fill="#b39878" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
        {/* Earbuds charging case */}
        <rect x="18" y="20" width="52" height="48" rx="14" fill={body} stroke={stroke} strokeWidth="1.5" />
        <line x1="18" y1="36" x2="70" y2="36" stroke={stroke} strokeWidth="1.2" />
        <rect x="37" y="34.5" width="14" height="3" rx="1.5" fill={accent} />
        <circle cx="44" cy="45" r="2" fill="#10b981" />
      </svg>
    );
  }

  // Accessories (charger / cable / magsafe)
  return (
    <svg viewBox="0 0 88 88" className="h-16 w-16" fill="none" aria-hidden="true">
      <rect x="24" y="20" width="40" height="44" rx="8" fill={body} stroke={stroke} strokeWidth="1.5" />
      <rect x="36" y="64" width="4" height="10" rx="1.5" fill="#64748b" />
      <rect x="48" y="64" width="4" height="10" rx="1.5" fill="#64748b" />
      <rect x="38" y="39" width="12" height="5" rx="2.5" fill="#334155" />
    </svg>
  );
}
