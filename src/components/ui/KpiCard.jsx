import { useEffect, useRef, useState } from 'react';
import './KpiCard.css';

function animateValue(start, end, duration, onUpdate) {
  const startTime = performance.now();
  const isFloat = !Number.isInteger(end);

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = start + (end - start) * eased;
    onUpdate(isFloat ? current : Math.round(current));
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

export default function KpiCard({ label, value, formattedValue, sub, icon: Icon, accentColor, accentBg }) {
  const [displayValue, setDisplayValue] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (value != null && !hasAnimated.current) {
      hasAnimated.current = true;
      const numericValue = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.-]/g, ''));
      if (!isNaN(numericValue) && numericValue > 0) {
        animateValue(0, numericValue, 1200, setDisplayValue);
      } else {
        setDisplayValue(value);
      }
    } else if (value != null) {
      setDisplayValue(typeof value === 'number' ? value : value);
    }
  }, [value]);

  const formatDisplay = () => {
    if (formattedValue) {
      // Replace the numeric portion with animated value
      if (typeof displayValue === 'number' && typeof value === 'number') {
        return formattedValue(displayValue);
      }
      return formattedValue(value);
    }
    if (typeof displayValue === 'number') {
      return displayValue.toLocaleString();
    }
    return displayValue;
  };

  return (
    <div
      className="kpi-card"
      style={{
        '--kpi-accent': accentColor,
        '--kpi-bg': accentBg,
      }}
    >
      <div className="kpi-card-header">
        <span className="kpi-card-label">{label}</span>
        {Icon && (
          <div className="kpi-card-icon">
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="kpi-card-value">{formatDisplay()}</div>
      {sub && <div className="kpi-card-sub">{sub}</div>}
    </div>
  );
}
