import React, { SVGProps, ReactNode, useState, useEffect, useRef } from 'react';

interface LiquidGlassSurfaceProps {
  children: ReactNode;
  className?: string;
  refraction?: boolean;
  frost?: boolean;
  interactive?: boolean;
}

type FilterProps = Omit<LiquidGlassSurfaceProps, 'children' | 'className'>;

const generateFilterId = (props: FilterProps): string => {
  const hash: string[] = [];
  if (props.refraction) hash.push('refraction');
  if (props.frost) hash.push('frost');
  if (props.interactive) hash.push('interactive');
  const h = hash.join('-') || 'base';
  return 'liquid-glass-' + h;
};

const createSvgFilterMarkup = (props: FilterProps): string => {
  const stdUrl = 'http://www.w3.org/2000/svg';
  const { refraction = true, frost = true, interactive = false } = props;
  const filterId = generateFilterId(props);

  const lines: string[] = [];
  lines.push('<svg xmlns="' + stdUrl + '" width="100%" height="100%" style="position: absolute; width: 0; height: 0; overflow: hidden;">');
  lines.push('  <defs>');

  // Turbulence noise function
  lines.push('    <filter id="liquid-turbulence-' + filterId.slice(-4) + '">');
  lines.push('      <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="3" result="turbulence"/>');
  lines.push('    </filter>');

  // Displacement map using turbulence as the displacement field
  lines.push('    <filter id="liquid-displacement-' + filterId.slice(-4) + '">');
  lines.push('      <feDisplacementMap in="SourceGraphic" in2="liquid-turbulence-' + filterId.slice(-4) + '"');
  lines.push('        scale="1.5"');
  lines.push('        xChannelSelector="R"');
  lines.push('        yChannelSelector="G"/>');
  lines.push('    </filter>');

  // Optional chromatic edge offset
  if (refraction) {
    lines.push('    <filter id="liquid-chroma-' + filterId.slice(-4) + '">');
    lines.push('      <feMerge>');
    lines.push('        <feMergeNode/>');
    lines.push('        <feMerge>');
    lines.push('          <!-- Red channel offset -->');
    lines.push('          <feOffset in="SourceGraphic" dx="1" result="red-offset"/>');
    lines.push('          <feGaussianBlur in="red-offset" stdDeviation="0.5"/>');
    lines.push('          <feComposite in2="liquid-turbulence-' + filterId.slice(-4) + '"');
    lines.push('            operator="in"');
    lines.push('            result="red-comp"/>');
    lines.push('        </feMerge>');
    lines.push('        <!-- Green channel (no offset) -->');
    lines.push('        <feMerge>');
    lines.push('          <feMergeNode/>');
    lines.push('          <feComposite in="SourceGraphic"');
    lines.push('            operator="over" />');
    lines.push('        </feMerge>');
    lines.push('        <!-- Blue channel offset in opposite direction -->');
    lines.push('        <feOffset in="SourceGraphic" dx="-1" result="blue-offset"/>');
    lines.push('        <feGaussianBlur in="blue-offset" stdDeviation="0.5"/>');
    lines.push('        <feComposite in2="liquid-turbulence-' + filterId.slice(-4) + '"');
    lines.push('          operator="in"');
    lines.push('          result="blue-comp"/>');
    lines.push('        </feMerge>');
    lines.push('      </feMerge>');
    lines.push('    </filter>');
  }

  // Specular rim highlight mask
  if (frost) {
    lines.push('    <filter id="liquid-rim-' + filterId.slice(-4) + '">');
    lines.push('      <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur"/>');
    lines.push('      <feComponentTransfer>');
    lines.push('        <feFuncA type="linear" slope="0.6"/>');
    lines.push('      </feComponentTransfer>');
    lines.push('      <feMerge>');
    lines.push('        <feMergeNode/>');
    lines.push('        <feMerge>');
    lines.push('          <feImage href="url(#red-comp)"/>');
    lines.push('        </feMerge>');
    lines.push('      </feMerge>');
    lines.push('    </filter>');
  }

  // Interactive pointer-reactive sheen filter
  if (interactive) {
    lines.push('    <filter id="liquid-sheen-' + filterId.slice(-4) + '">');
    lines.push('      <feFuncA type="table" tableValues="0 0.2"/>');
    lines.push('    </filter>');
  }

  lines.push('  </defs>');
  lines.push('</svg>');

  return lines.join('\n');
};

export default function LiquidGlassSurface({
  children,
  className,
  refraction = true,
  frost = true,
  interactive = false,
}: LiquidGlassSurfaceProps) {
  const filterId = generateFilterId({ refraction, frost, interactive });
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!interactive) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Calculate sheen position based on mouse position
      const rotate = (x / rect.width - 0.5) * 20;
      const scale = 1 + (y / rect.height - 0.5) * 0.1;

      // Apply CSS custom properties for sheen animation
      ref.current.style.setProperty('--sheen-rotate', rotate + 'deg');
      ref.current.style.setProperty('--sheen-scale', scale.toFixed(2));
      setIsHovered(true);
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      if (ref.current) {
        ref.current.style.removeProperty('--sheen-rotate');
        ref.current.style.removeProperty('--sheen-scale');
      }
    };

    ref.current?.addEventListener('mousemove', handleMouseMove);
    ref.current?.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      ref.current?.removeEventListener('mousemove', handleMouseMove);
      ref.current?.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [interactive]);

  // Generate the SVG filter markup inline
  const svgFilterMarkup = createSvgFilterMarkup({ refraction, frost, interactive });

  // Build CSS class names
  const baseClasses: string[] = [
    'overflow-hidden',
    'rounded-xl',
    'transition-all',
    'duration-300',
    'bg-white/[0.8]',
    'backdrop-blur-lg',
    'border',
    'border-white/[0.2]',
    'shadow-lg',
    'shadow-white/5',
  ];
  if (frost) {
    baseClasses.push('bg-white/[0.6]');
    baseClasses.push('border-white/[0.3]');
  }
  if (interactive) {
    baseClasses.push('cursor-pointer');
  }
  if (className) {
    baseClasses.push(className);
  }

  return (
    <div
      ref={ref}
      className={baseClasses.join(' ')}
      style={{
        // Reference the inline filter via CSS filter property
        filter: 'url(#' + filterId + ')',
        // Sheen variables for interactive mode
        ...(interactive && {
          '--sheen-rotate': '0deg',
          '--sheen-scale': '1',
        }),
      }}
    >
      {svgFilterMarkup}

      <div className="inset-0 rounded-xl pointer-events-none"
        style={{
          ...(frost && {
            background: 'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 100%)',
          }),
        }}
      >
        {interactive && (
          <div className="absolute inset-0 rounded-xl overflow-hidden"
            style={{
              // Pointer-reactive sheen gradient
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 50%, rgba(239,68,68,0.08) 100%)',
              transform: 'rotate(var(--sheen-rotate)) scale(var(--sheen-scale))',
              transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        )}

        <div className="relative z-10 px-6 py-8">
          {children}
        </div>
      </div>
    </div>
  );
}