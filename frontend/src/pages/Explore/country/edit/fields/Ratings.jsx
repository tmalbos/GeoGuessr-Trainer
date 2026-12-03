import RatingDots from "../RatingDots.jsx";
import { RATINGS } from "../../tags.js";

export default function Ratings({ rating, onChange, clue }) {
  return <div className="ed-extra">
    <div className="rates-dots">
      {RATINGS.map(([k, label, lo, hi]) => <RatingDots key={k} label={label} lo={lo} hi={hi} value={rating[k]}
        onChange={(v) => onChange(k, v)} />)}
      {!clue && <p className="muted">Ratings fill in by themselves until you set one. × gives it back to the automation.</p>}
    </div>
  </div>;
}
