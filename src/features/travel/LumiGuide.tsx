import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useModalA11y } from '../../components/common/useModalA11y';
import { LUMI_GUIDE_ACTIONS, type LumiGuide as Guide } from './lumiGuides';
import './lumi-guide.css';

interface SpotBox {
  top: number;
  left: number;
  width: number;
  height: number;
  radius: number;
  deviceW: number;
  deviceH: number;
}

export function LumiGuide({ guide, onClose }: { guide: Guide; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const current = guide.steps[step] || guide.steps[0];
  const action = LUMI_GUIDE_ACTIONS[current.action || guide.action];

  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<SpotBox | null>(null);
  const [cardSize, setCardSize] = useState({ width: 332, height: 220 });

  useModalA11y({ isOpen: true, onClose, modalRef: overlayRef });

  const measure = useCallback(() => {
    const overlay = overlayRef.current;
    const device = overlay?.closest('.travel-device') as HTMLElement | null;
    if (!device) return;

    const deviceRect = device.getBoundingClientRect();
    const deviceW = device.clientWidth;
    const deviceH = device.clientHeight;

    if (cardRef.current) {
      const nextW = cardRef.current.offsetWidth || 332;
      const nextH = cardRef.current.offsetHeight || 220;
      setCardSize((prev) => (prev.width === nextW && prev.height === nextH ? prev : { width: nextW, height: nextH }));
    }

    if (!current.target) {
      setSpot(null);
      return;
    }

    const targetEl = device.querySelector(current.target) as HTMLElement | null;
    if (!targetEl) {
      setSpot(null);
      return;
    }

    const rect = targetEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || rect.height > deviceH * 0.68) {
      setSpot(null);
      return;
    }

    const originLeft = deviceRect.left + device.clientLeft;
    const originTop = deviceRect.top + device.clientTop;
    const pad = current.pad ?? 6;

    const rawLeft = rect.left - originLeft;
    const rawTop = rect.top - originTop;
    const left = Math.max(4, rawLeft - pad);
    const top = Math.max(4, rawTop - pad);
    const right = Math.min(deviceW - 4, rawLeft + rect.width + pad);
    const bottom = Math.min(deviceH - 4, rawTop + rect.height + pad);

    const computedRadius = parseFloat(window.getComputedStyle(targetEl).borderRadius) || 14;
    const isPill = computedRadius >= Math.min(rect.width, rect.height) / 2 - 2;
    const radius = isPill ? 999 : Math.min(26, Math.max(12, computedRadius + 4));

    setSpot({
      top,
      left,
      width: Math.max(24, right - left),
      height: Math.max(24, bottom - top),
      radius,
      deviceW,
      deviceH,
    });
  }, [current.target, current.pad]);

  // Scroll target into view when step changes, and track layout during smooth scroll.
  useEffect(() => {
    const overlay = overlayRef.current;
    const device = overlay?.closest('.travel-device') as HTMLElement | null;
    if (!device) return;

    if (current.target) {
      const targetEl = device.querySelector(current.target) as HTMLElement | null;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }

    let raf = 0;
    const startedAt = performance.now();
    const tick = () => {
      measure();
      if (performance.now() - startedAt < 450) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);

    const onScroll = () => measure();
    const observer = new ResizeObserver(() => measure());
    observer.observe(device);
    if (cardRef.current) observer.observe(cardRef.current);
    device.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      device.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [step, guide.id, current.target, measure]);

  useLayoutEffect(() => {
    measure();
  }, [measure, step]);

  // Compute anchored card placement and speech-bubble arrow position.
  let cardStyle: React.CSSProperties | undefined;
  let arrowSide: 'top' | 'bottom' | null = null;
  let arrowLeft = 40;

  if (spot) {
    const margin = 14;
    const gap = 14;
    const spaceBelow = spot.deviceH - (spot.top + spot.height) - margin;
    const spaceAbove = spot.top - margin;

    const placeBottom = spaceBelow >= cardSize.height + gap || (spaceBelow >= 175 && spaceBelow >= spaceAbove);
    const placeTop = !placeBottom && (spaceAbove >= cardSize.height + gap || spaceAbove > spaceBelow);

    if (placeBottom || placeTop) {
      const targetCenterX = spot.left + spot.width / 2;
      const maxCardW = Math.min(340, spot.deviceW - margin * 2);
      const actualW = Math.min(cardSize.width, maxCardW);
      const left = Math.max(margin, Math.min(spot.deviceW - actualW - margin, targetCenterX - actualW / 2));

      const rawTop = placeBottom ? spot.top + spot.height + gap : spot.top - cardSize.height - gap;
      const top = Math.max(margin, Math.min(spot.deviceH - cardSize.height - margin, rawTop));

      arrowSide = placeBottom ? 'top' : 'bottom';
      arrowLeft = Math.max(26, Math.min(actualW - 26, targetCenterX - left));
      cardStyle = {
        top: `${top}px`,
        left: `${left}px`,
        width: `${maxCardW}px`,
      };
    }
  }

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Lumi hướng dẫn: ${guide.name}`}
      tabIndex={-1}
      className="lumi-coachmark-overlay"
    >
      {/* Dimmed backdrop; falls back to full scrim when no spotlight target is present */}
      <div
        className={`lumi-coachmark-scrim ${spot ? '' : 'is-fallback'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Illuminated spotlight cutout over target element */}
      {spot && (
        <div
          className="lumi-spotlight-hole"
          aria-hidden="true"
          style={{
            top: `${spot.top}px`,
            left: `${spot.left}px`,
            width: `${spot.width}px`,
            height: `${spot.height}px`,
            borderRadius: `${spot.radius}px`,
          }}
        />
      )}

      {/* Anchored speech-bubble card with transparent Lumi mascot */}
      <div
        ref={cardRef}
        className={`lumi-coachmark-card ${cardStyle ? 'is-anchored' : 'is-centered'}`}
        style={cardStyle}
      >
        {arrowSide && (
          <span
            className={`lumi-coachmark-arrow is-${arrowSide}`}
            style={{ left: `${arrowLeft}px` }}
            aria-hidden="true"
          />
        )}

        <button
          type="button"
          className="lumi-guide-close"
          aria-label="Đóng hướng dẫn"
          onClick={onClose}
        >
          <X size={17} />
        </button>

        <div className="lumi-coachmark-top">
          <img
            className="lumi-coachmark-mascot animate-mascot-float"
            src={action.src}
            alt={`Lumi ${action.label}`}
            width={512}
            height={512}
          />
          <div className="lumi-coachmark-header-copy">
            <span className="lumi-guide-category">
              {guide.name} · {step + 1}/{guide.steps.length}
            </span>
            <h2>{current.title}</h2>
          </div>
        </div>

        <div className="lumi-coachmark-copy" aria-live="polite" aria-atomic="true">
          <p>{current.text}</p>
        </div>

        <div
          className="lumi-guide-progress"
          aria-label={`Hướng dẫn ${step + 1} trên ${guide.steps.length}`}
        >
          {guide.steps.map((_, i) => (
            <span key={i} className={i === step ? 'current' : ''} />
          ))}
        </div>

        <div className="lumi-guide-actions">
          <button
            type="button"
            className="lumi-guide-prev"
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
          >
            <ArrowLeft size={14} />
            Trước
          </button>
          <button type="button" className="lumi-guide-skip" onClick={onClose}>
            Bỏ qua
          </button>
          <button
            type="button"
            className="lumi-guide-next"
            onClick={() => (step === guide.steps.length - 1 ? onClose() : setStep((s) => s + 1))}
          >
            {step === guide.steps.length - 1 ? 'Đã hiểu' : 'Tiếp theo'}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
