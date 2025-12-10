import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Navbar({ categories, user, onLogout, cart }) {
  // Calcul du nombre total d’articles dans le panier
  const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);

  // État pour la recherche
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Gestion de la recherche avec contrôle de saisie
  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setError("Veuillez saisir un terme de recherche.");
      return;
    }
    setError("");
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top shadow-lg bg-brand-blue">
      <div className="container container-xl">
        {/* Logo / marque */}
        <Link className="navbar-brand fw-bolder fs-4 text-white" to="/">
          TECHFIX PRO
        </Link>

        {/* Menu catégories */}
        <ul className="navbar-nav me-3 d-none d-lg-flex">
          <li className="nav-item dropdown">
            <a
              className="nav-link dropdown-toggle text-white fw-bolder fs-6"
              href="#"
              id="navbarDropdown"
              role="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <i className="bi bi-grid-3x3-gap-fill me-1"></i> Catégories
            </a>
            <ul
              className="dropdown-menu dropdown-menu-dark dropdown-menu-lg"
              aria-labelledby="navbarDropdown"
            >
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link className="dropdown-item" to={`/category/${cat.id}`}>
                    {cat.label}
                  </Link>
                </li>
              ))}
              <li>
                <hr className="dropdown-divider" />
              </li>
              <li>
                <Link className="dropdown-item" to="/products">
                  Tous les produits
                </Link>
              </li>
            </ul>
          </li>
        </ul>

        {/* Barre de recherche avec validation */}
        <form
          className="d-flex mx-auto col-lg-5"
          role="search"
          onSubmit={handleSearch}
        >
          <input
            className="form-control me-2"
            type="search"
            placeholder="Rechercher des composants, promotions et produits..."
            aria-label="Recherche"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-sm btn-accent-cyan" type="submit">
            <i className="bi bi-search"></i>
          </button>
        </form>
        {error && <p className="text-warning small mt-2">{error}</p>}

        {/* Zone utilisateur et panier */}
        <div className="d-flex ms-auto">
          {user ? (
            <button
              className="btn btn-outline-light me-2 d-none d-lg-block"
              onClick={onLogout}
            >
              <i className="bi bi-person"></i> Déconnexion
            </button>
          ) : (
            <Link
              className="btn btn-outline-light me-2 d-none d-lg-block"
              to="/login"
            >
              <i className="bi bi-person"></i> Compte
            </Link>
          )}

          <Link
            className="btn btn-outline-light position-relative"
            to="/cart"
          >
            <i className="bi bi-cart"></i> Panier
            {totalQty > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {totalQty}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
