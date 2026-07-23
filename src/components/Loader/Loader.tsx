import './Loader.css';

export default function Loader() {
  return (
    <div className="loader" id="loader">
      <div className="loader__content">
        <span className="loader__logo gradient-text">JCC</span>
        <div className="loader__bar">
          <div className="loader__bar-fill" />
        </div>
      </div>
    </div>
  );
}
