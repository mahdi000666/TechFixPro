import { Link } from "react-router-dom";

export default function ProductCard({ product, onAdd }) {
  // Image par défaut si aucune image n’est disponible
  const imageUrl =
    product.imageUrl ||
    "http://localhost:8090/dolibarr/dolibarr_documents/produit/produit.svg";

  // Formatage du prix en dinars tunisiens
  const formatPrice = (price) =>
    new Intl.NumberFormat("fr-TN", {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(price) + " DT";

  return (
    <div className="card border-0 shadow-sm product-card text-center h-100">
      {/* Badge PROMO en haut à gauche */}
      <span className="badge bg-danger position-absolute top-0 start-0 m-2">
        NOUVEAU
      </span>

      {/* Image cliquable vers la page détail produit */}
      <Link to={`/product/${product.id}`} className="text-decoration-none">
        <img
          src={imageUrl}
          alt={product.label}
          className="card-img-top p-4"
          style={{ width: 220, height: 220, objectFit: "cover" }}
        />
      </Link>

      <div className="card-body d-flex flex-column">
        {/* Titre cliquable vers la page détail produit */}
        <Link
          to={`/product/${product.id}`}
          className="card-title fw-semibold text-dark-charcoal text-decoration-none"
        >
          {product.label}
        </Link>

        {/* Prix du produit */}
        <p className="card-text fw-bold text-accent-cyan fs-5">
          {formatPrice(product.price)}
        </p>

        {/* Bouton Ajouter au panier */}
        <button
          onClick={onAdd}
          className="btn btn-sm btn-accent-cyan w-100 mt-2"
        >
          <i className="bi bi-cart-plus me-1"></i> Ajouter au panier
        </button>
      </div>
    </div>
  );
}
