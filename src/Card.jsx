export default function Card({ id, name, image, onClick }) {
  return (
    <div className="card" onClick={() => onClick(id)}>
      <img src={image} alt={name} className="card-image" />
      <h3 className="card-name">{name.charAt(0).toUpperCase() + name.slice(1)}</h3>
    </div>
  );
}
