import './Skeleton.css';

export default function Skeleton({ type = 'text', count = 1, className = '' }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton skeleton-${type} ${className}`} />
      ))}
    </>
  );
}
