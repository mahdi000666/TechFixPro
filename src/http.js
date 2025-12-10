// Instance admin (catalogue)
import axios from "axios";
export const httpAdmin = axios.create({
  baseURL: import.meta.env.VITE_DOLIBARR_API_URL,
  headers: {
    "Content-Type": "application/json",
    "DOLAPIKEY": import.meta.env.VITE_DOLIBARR_ADMIN_KEY
  }
});

// Instance client (login + commandes)
export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_DOLIBARR_API_URL,
  headers: { "Content-Type": "application/json" }
});

export function setClientApiKey(token) {
  if (token) httpClient.defaults.headers["DOLAPIKEY"] = token;
  else delete httpClient.defaults.headers["DOLAPIKEY"];
}
