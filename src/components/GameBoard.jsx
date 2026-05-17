import Card from './Card';
import './GameBoard.css';

export default function GameBoard({ cards, columns, onFlip, isCustomImages }) {
  return (
    <div
      className="game-board"
      style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
    >
      {cards.map((card, idx) => (
        <Card key={card.id} card={card} onFlip={onFlip} index={idx} isImage={isCustomImages} />
      ))}
    </div>
  );
}
