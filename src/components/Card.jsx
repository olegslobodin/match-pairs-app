import './Card.css';

export default function Card({ card, onFlip, index, isImage }) {
  const { id, emoji, state } = card;

  const handleClick = () => {
    if (state === 'face-down') {
      onFlip(id);
    }
  };

  const animDelay = `${index * 50}ms`;

  return (
    <div
      className={`card ${state}`}
      onClick={handleClick}
      role="button"
      aria-label={state === 'face-up' || state === 'matched' ? emoji : 'Hidden card'}
      style={{ animationDelay: animDelay }}
    >
      <div className="card-inner">
        <div className="card-front">
          {isImage ? (
            <img className="card-image" src={emoji} alt="" draggable={false} />
          ) : (
            <span className="card-emoji">{emoji}</span>
          )}
        </div>
        <div className="card-back">
          <span className="card-back-icon">?</span>
        </div>
      </div>
    </div>
  );
}
