import { forwardRef, useId, useMemo } from 'react';

/**
 * Reusable Liquid Morph Hover Effect button adapted from the supplied Framer implementation.
 * Uses three staggered CSS-animated blobs inside an SVG gooey filter (`feGaussianBlur`,
 * `feColorMatrix`, `feComposite`) with unique per-instance filter IDs, keyboard parity,
 * touch press feedback, and `prefers-reduced-motion` support.
 */
const LiquidMorphButton = forwardRef(function LiquidMorphButton(
  {
    label,
    children,
    href,
    openInNewTab = false,
    onClick,
    type = 'button',
    padding = '10px 20px',
    radius = '999px',
    border = '1px solid rgba(23, 23, 23, 0.16)',
    blobSize = 24,
    blobRise = 165,
    blobScale = 3.5,
    blobSpacing = 48,
    blobBottomOffset = 26,
    hoverDelayStep = 50,
    transitionDuration = 500,
    blobTransitionDuration = 700,
    backgroundColor = '#D95B35',
    textColor = '#FFFFFF',
    blobColor = '#F5F3EE',
    hoverTextColor = '#171717',
    shadow = 'none',
    font,
    className = '',
    style,
    ...rest
  },
  ref
) {
  const paddingCss = useMemo(() => {
    if (!padding) return '0px';
    if (typeof padding === 'string') return padding;
    const { top, right, bottom, left } = padding;
    if ([top, right, bottom, left].every(Boolean)) {
      return `${top} ${right} ${bottom} ${left}`;
    }
    return '0px';
  }, [padding]);

  const rawId = useId();
  const filterId = useMemo(
    () => `goo_${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawId]
  );

  const cssVars = {
    '--lmb-bg': backgroundColor,
    '--lmb-text': textColor,
    '--lmb-border': border || '0',
    '--lmb-radius': radius,
    '--lmb-padding': paddingCss,
    '--lmb-shadow': shadow || 'none',
    '--lmb-hover-text': hoverTextColor,
    '--lmb-blob-color': blobColor,
    '--lmb-blob-size': `${blobSize}px`,
    '--lmb-blob-bottom': `${-Math.abs(blobBottomOffset)}px`,
    '--lmb-blob-spacing': `${blobSpacing}px`,
    '--lmb-blob-rise': `${-Math.abs(blobRise)}%`,
    '--lmb-blob-scale': blobScale,
    '--lmb-delay-step': `${Math.max(0, hoverDelayStep)}ms`,
    '--lmb-delay-step-2': `${Math.max(0, hoverDelayStep) * 2}ms`,
    '--lmb-duration': `${Math.max(0, transitionDuration)}ms`,
    '--lmb-blob-duration': `${Math.max(0, blobTransitionDuration)}ms`,
    ...style,
  };

  const content = (
    <>
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
        style={{
          position: 'absolute',
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <filter
            id={filterId}
            x="-60%"
            y="-140%"
            width="220%"
            height="380%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="7"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <span
        className="lmb-bg"
        aria-hidden="true"
        style={{ filter: `url(#${filterId})` }}
      >
        <span className="lmb-blob" />
        <span className="lmb-blob" />
        <span className="lmb-blob" />
      </span>
      <span
        className="lmb-label"
        style={{
          ...font,
          lineHeight: font?.lineHeight ?? '1em',
        }}
      >
        {children ?? label}
      </span>
    </>
  );

  const trimmedHref = href?.trim();
  const classes = `lmb-button ${className}`.trim();

  if (trimmedHref) {
    return (
      <a
        ref={ref}
        href={trimmedHref}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noreferrer noopener' : undefined}
        onClick={onClick}
        className={classes}
        style={cssVars}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      className={classes}
      style={cssVars}
      {...rest}
    >
      {content}
    </button>
  );
});

export default LiquidMorphButton;
