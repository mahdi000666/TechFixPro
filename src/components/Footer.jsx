// src/components/Footer.jsx
import { Link } from "react-router-dom";
import { useState } from "react";

export default function Footer() {
  // État pour gérer l'email et les erreurs de saisie
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  // Fonction de validation simple en français
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      setError("Veuillez saisir votre adresse e-mail.");
      return;
    }
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
      setError("Adresse e-mail invalide.");
      return;
    }
    setError("");
    alert("✅ Inscription réussie à la newsletter !");
  };

  return (
    <footer className="footer-anthracite text-white py-5 mt-auto">
      <div className="container container-xl">
        <div className="row">
          {/* Bloc présentation entreprise */}
          <div className="col-md-3 mb-3">
            <h5 className="fw-bold">TECHFIX PRO</h5>
            <p className="small opacity-75">
              Votre source pour une technologie haute performance.
            </p>
          </div>

          {/* Bloc support */}
          <div className="col-md-3 mb-3">
            <h5 className="fw-bold">Support</h5>
            <ul className="list-unstyled small">
              <li><Link to="/contact" className="footer-link">Nous contacter</Link></li>
              <li><Link to="/returns" className="footer-link">Retours & Remboursements</Link></li>
              <li><Link to="/faq" className="footer-link">FAQ</Link></li>
            </ul>
          </div>

          {/* Bloc entreprise */}
          <div className="col-md-3 mb-3">
            <h5 className="fw-bold">Entreprise</h5>
            <ul className="list-unstyled small">
              <li><Link to="/about" className="footer-link">À propos</Link></li>
              <li><Link to="/careers" className="footer-link">Carrières</Link></li>
              <li><Link to="/privacy" className="footer-link">Politique de confidentialité</Link></li>
            </ul>
          </div>

          {/* Bloc connexion et newsletter */}
          <div className="col-md-3 mb-3">
            <h5 className="fw-bold">Réseaux sociaux</h5>
            <div className="d-flex gap-3">
              <a href="#" className="social-icon"><i className="bi bi-twitter fs-5"></i></a>
              <a href="#" className="social-icon"><i className="bi bi-instagram fs-5"></i></a>
              <a href="#" className="social-icon"><i className="bi bi-facebook fs-5"></i></a>
            </div>
            <p className="small mt-3 opacity-75">Inscrivez-vous à notre newsletter :</p>
            <form className="d-flex" onSubmit={handleSubmit}>
              <input
                type="email"
                className="form-control form-control-sm me-2"
                placeholder="Votre e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button className="btn btn-accent-footer btn-sm" style={{ minWidth: 80 }}>
                S'inscrire
              </button>
            </form>
            {error && <p className="text-warning small mt-2">{error}</p>}
          </div>
        </div>

        <hr className="my-4 border-light opacity-25" />
        <div className="text-center small opacity-75">
          © {new Date().getFullYear()} TechFix Pro. Tech You Trust.
        </div>
      </div>
    </footer>
  );
}
