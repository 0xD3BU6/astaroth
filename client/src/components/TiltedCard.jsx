import { forwardRef, useCallback, useEffect, useRef } from 'react';

/**
 * Spring-based 3D tilt wrapper.
 *
 * Rather than snapping the transform straight to the pointer, each channel
 * (rotateX, rotateY, scale, and the caption's position/angle) is driven by a
 * small velocity spring integrated in a single rAF loop — so the card leans in,
 * overshoots a touch, and settles. That easing is what makes it feel physical.
 *
 * The whole loop parks itself when everything is at rest, so an idle grid of
 * cards costs nothing.
 */

const STIFFNESS = 0.11;
const DAMPING = 0.76;
const EPSILON = 0.0006;

function spring(initial) {
  return { value: initial, target: initial, velocity: 0 };
}

/** One integration step. Returns true while still moving. */
function step(s) {
  const delta = s.target - s.value;
  s.velocity = (s.velocity + delta * STIFFNESS) * DAMPING;
  s.value += s.velocity;
  if (Math.abs(delta) < EPSILON && Math.abs(s.velocity) < EPSILON) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

const TiltedCard = forwardRef(function TiltedCard(
  {
    children,
    className = '',
    rotateAmplitude = 12,
    scaleOnHover = 1.05,
    captionText = '',
    showTooltip = true,
    as: Tag = 'article',
    ...rest
  },
  forwardedRef
) {
  const hostRef = useRef(null);

  // keep our own handle on the node while still honouring a forwarded ref
  const attach = (el) => {
    hostRef.current = el;
    if (typeof forwardedRef === 'function') forwardedRef(el);
    else if (forwardedRef) forwardedRef.current = el;
  };
  const capRef = useRef(null);
  const frame = useRef(null);
  // Deliberately no hover state: re-rendering on hover would let React rewrite
  // className and clobber classes set from outside. CSS :hover covers it.

  // one spring per animated channel
  const springs = useRef({
    rx: spring(0),
    ry: spring(0),
    scale: spring(1),
    capX: spring(0),
    capY: spring(0),
    capRot: spring(0),
    capOpacity: spring(0),
  });

  const tick = useCallback(() => {
    const el = hostRef.current;
    const s = springs.current;
    if (!el) return;

    let moving = false;
    for (const key of Object.keys(s)) moving = step(s[key]) || moving;

    el.style.setProperty('--tilt-x', `${s.rx.value.toFixed(3)}deg`);
    el.style.setProperty('--tilt-y', `${s.ry.value.toFixed(3)}deg`);
    el.style.setProperty('--tilt-scale', s.scale.value.toFixed(4));

    if (capRef.current) {
      capRef.current.style.transform =
        `translate3d(${s.capX.value.toFixed(1)}px, ${s.capY.value.toFixed(1)}px, 0) ` +
        `rotate(${s.capRot.value.toFixed(2)}deg)`;
      capRef.current.style.opacity = s.capOpacity.value.toFixed(3);
    }

    frame.current = moving ? requestAnimationFrame(tick) : null;
  }, []);

  const kick = useCallback(() => {
    if (frame.current == null) frame.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(
    () => () => {
      if (frame.current != null) cancelAnimationFrame(frame.current);
    },
    []
  );

  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onMove = (e) => {
    const el = hostRef.current;
    if (!el || reduced) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height;

    const s = springs.current;
    s.rx.target = (0.5 - py) * rotateAmplitude * 2; // lean toward the cursor
    s.ry.target = (px - 0.5) * rotateAmplitude * 2;

    // caption trails the pointer and banks with horizontal speed
    const nextX = e.clientX - rect.left + 14;
    const nextY = e.clientY - rect.top + 14;
    s.capRot.target = Math.max(-14, Math.min(14, (nextX - s.capX.target) * 0.7));
    s.capX.target = nextX;
    s.capY.target = nextY;

    // the gradient wash tracks the pointer directly (no spring — it reads better)
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
    el.style.setProperty('--image-shift-x', `${((0.5 - px) * 3.4).toFixed(2)}px`);
    el.style.setProperty('--image-shift-y', `${((0.5 - py) * 3.4).toFixed(2)}px`);
    el.style.setProperty('--content-shift-x', `${((px - 0.5) * 2.4).toFixed(2)}px`);
    el.style.setProperty('--content-shift-y', `${((py - 0.5) * 2.4).toFixed(2)}px`);
    kick();
  };

  const onEnter = (e) => {
    if (reduced) return;
    const s = springs.current;
    s.scale.target = scaleOnHover;
    s.capOpacity.target = showTooltip && captionText ? 1 : 0;
    // seed the caption at the cursor so it doesn't fly in from the corner
    const rect = hostRef.current?.getBoundingClientRect();
    if (rect) {
      s.capX.value = s.capX.target = e.clientX - rect.left + 14;
      s.capY.value = s.capY.target = e.clientY - rect.top + 14;
    }
    kick();
  };

  const onLeave = () => {
    const s = springs.current;
    s.rx.target = 0;
    s.ry.target = 0;
    s.scale.target = 1;
    s.capOpacity.target = 0;
    s.capRot.target = 0;
    const el = hostRef.current;
    if (el) {
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '50%');
      el.style.setProperty('--image-shift-x', '0px');
      el.style.setProperty('--image-shift-y', '0px');
      el.style.setProperty('--content-shift-x', '0px');
      el.style.setProperty('--content-shift-y', '0px');
    }
    kick();
  };

  return (
    <Tag
      ref={attach}
      className={`tilted-card ${className}`}
      onPointerMove={onMove}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      {...rest}
    >
      {children}
      {showTooltip && captionText && (
        <span ref={capRef} className="tilted-card__caption" aria-hidden="true">
          {captionText}
        </span>
      )}
    </Tag>
  );
});

export default TiltedCard;
