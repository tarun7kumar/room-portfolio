/**
 * Realistic smartphone hardware frame adapted from the supplied Phone Frame component.
 * Renders straight-on by default with bezel, side buttons, subtle edge rim, drop shadow,
 * camera cutout, and support for interactive React children inside the screen area.
 */
export default function PhoneFrame({
  children,
  screenshot = null,
  fit = 'cover',
  screenColor = '#F5F3EE',
  frameColor = '#1C1C1E',
  edgeColor = '#3A3A3C',
  bezel = 10,
  radius = 48,
  camera = 'pill',
  showButtons = true,
  rotate = 0,
  tilt = 0,
  shadow = true,
  shadowColor = 'rgba(0, 0, 0, 0.35)',
  style,
  className = '',
}) {
  const innerRadius = Math.max(0, radius - bezel);
  const buttonStyle = {
    position: 'absolute',
    width: 3,
    borderRadius: 2,
    background: edgeColor,
  };

  return (
    <div
      className={`relative w-full h-full select-none ${className}`}
      style={{
        ...style,
        perspective: tilt !== 0 ? 1600 : undefined,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `rotate(${rotate}deg) rotateY(${tilt}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {showButtons && (
          <>
            <span
              aria-hidden="true"
              style={{ ...buttonStyle, left: -2, top: '18%', height: '6%' }}
            />
            <span
              aria-hidden="true"
              style={{ ...buttonStyle, left: -2, top: '27%', height: '9%' }}
            />
            <span
              aria-hidden="true"
              style={{ ...buttonStyle, right: -2, top: '24%', height: '13%' }}
            />
          </>
        )}

        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxSizing: 'border-box',
            padding: bezel,
            borderRadius: radius,
            background: frameColor,
            boxShadow: [
              `inset 0 0 0 1.5px ${edgeColor}`,
              shadow
                ? `0 30px 60px -20px ${shadowColor}, 0 12px 24px -12px ${shadowColor}`
                : '',
            ]
              .filter(Boolean)
              .join(', '),
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              borderRadius: innerRadius,
              background: screenColor,
            }}
          >
            {children
              ? children
              : screenshot?.src && (
                  <img
                    src={screenshot.src}
                    srcSet={screenshot.srcSet}
                    alt={screenshot.alt ?? ''}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: fit,
                      display: 'block',
                    }}
                  />
                )}

            {camera === 'pill' && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '1.6%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '30%',
                  height: '3.4%',
                  minHeight: 14,
                  borderRadius: 999,
                  background: '#000',
                  zIndex: 30,
                  pointerEvents: 'none',
                }}
              />
            )}

            {camera === 'dot' && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '1.8%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: '#000',
                  zIndex: 30,
                  pointerEvents: 'none',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
