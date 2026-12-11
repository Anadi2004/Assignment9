import './Loader.css';

export default function Loader({ message = 'Loading...' }) {
  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <div className="loader-ring">
        <div /><div /><div /><div />
      </div>
      <p className="loader-msg">{message}</p>
    </div>
  );
}

