import { Link } from "react-router-dom";

export default function CategoryCard({ category }) {
  const imageUrl =
    category.imageUrl ||
    "https://placehold.co/500x500/f8f9fa/1a1a1a?text=Catégorie";

  return (
    <div className="card border-0 shadow-sm category-card text-center h-100">
      {/* Image cliquable vers la page catégorie */}
      <Link to={`/category/${category.id}`} className="text-decoration-none">
        <img
          src={imageUrl}
          alt={category.label}
          className="card-img-top p-4"
          style={{ width: 220, height: 220, objectFit: "cover" }}
        />
      </Link>

      <div className="card-body d-flex flex-column">
        {/* Nom de la catégorie */}
        <Link
          to={`/category/${category.id}`}
          className="card-title fw-semibold text-dark-charcoal text-decoration-none"
        >
          {category.label}
        </Link>
      </div>
    </div>
  );
}
