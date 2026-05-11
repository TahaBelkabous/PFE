const Spinner = ({ label = 'Chargement…' }) => (
  <div className="spinner-wrap" role="status" aria-live="polite">
    <span className="spinner" aria-hidden />
    {label && <span className="spinner-label">{label}</span>}
  </div>
);

export default Spinner;
