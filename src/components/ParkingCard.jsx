import { Link, useNavigate } from "react-router-dom";
import Icon from "./Icon";
import ParkingArt from "./ParkingArt";
import { Availability } from "./UI";
import { useDemo } from "../context/DemoContext";
import { useUI } from "../context/UIContext";
import { FACILITIES, TYPES, money } from "../lib/format";

export function FavButton({ id, className = "" }) {
  const { isFav, toggleFav } = useDemo();
  const { toast } = useUI();
  const on = isFav(id);
  return (
    <button className={`fav ${on ? "on" : ""} ${className}`} aria-pressed={on} aria-label={on ? "Remove from favourites" : "Add to favourites"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toast(toggleFav(id) ? "Added to favourites" : "Removed from favourites", "info"); }}>
      <Icon name="Heart" size={18} fill={on ? "currentColor" : "none"} />
    </button>
  );
}

export function Rating({ space }) {
  if (!space.rating) return <span className="muted xs">New</span>;
  return <span className="rating"><Icon name="Star" size={14} fill="currentColor" />{space.rating.toFixed(1)}<span className="muted xs">({space.reviews})</span></span>;
}

export default function ParkingCard({ space, selected, compact, onSelect }) {
  const nav = useNavigate();
  const full = space.spotsLeft === 0;
  return (
    <article className={`space-card ${selected ? "selected" : ""} ${compact ? "compact" : ""}`} onMouseEnter={onSelect}>
      <Link to={`/parking/${space._id}`} className="space-img" aria-label={`View ${space.name}`}>
        <ParkingArt seed={space._id} />
        <span className="type-chip">{TYPES[space.parkingType] || "Parking"}</span>
      </Link>
      <FavButton id={space._id} />
      <div className="space-body">
        <div className="row between gap-sm">
          <h3 className="ellipsis"><Link to={`/parking/${space._id}`}>{space.name}</Link></h3>
          <Rating space={space} />
        </div>
        <p className="muted small row gap-xs"><Icon name="MapPin" size={14} /><span className="ellipsis">{space.address}, {space.city}</span></p>
        {!compact && space.facilities?.length > 0 && (
          <div className="facility-row">
            {space.facilities.slice(0, 3).map((f) => FACILITIES[f] && <span key={f} className="facility"><Icon name={FACILITIES[f].icon} size={13} />{FACILITIES[f].label}</span>)}
            {space.facilities.length > 3 && <span className="facility">+{space.facilities.length - 3}</span>}
          </div>
        )}
        <div className="row between">
          <Availability space={space} />
          {space.distanceKm != null && <span className="muted xs">{space.distanceKm} km away</span>}
        </div>
        <div className="space-foot">
          <p><strong>{money(space.pricePerHour)}</strong><span className="muted small"> /hr</span></p>
          <button className="btn sm" disabled={full} onClick={() => nav(`/parking/${space._id}#book`)}>{full ? "Full" : "Book now"}</button>
        </div>
      </div>
    </article>
  );
}
