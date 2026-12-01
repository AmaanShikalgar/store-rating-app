function Field({ label, error, textarea, ...props }) {
  return (
    <label className="field">
      {label}
      {textarea ? <textarea rows="3" {...props} /> : <input {...props} />}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export default Field;
