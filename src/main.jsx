import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles/global.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// Import React Query
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense } from "react";
import Loader from "./components/Loader"; // spinner global

// Créer un client React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      suspense: true,        // active Suspense pour toutes les requêtes
      staleTime: 5 * 60 * 1000, // données fraîches 5 min
      cacheTime: 30 * 60 * 1000 // cache conservé 30 min
    }
  }
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {/* Suspense affiche Loader tant que les données ne sont pas prêtes */}
        <Suspense fallback={<Loader />}>
          <App />
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
