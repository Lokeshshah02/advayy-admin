export const PRODUCTION_API_URL = 'https://advayy-backend.onrender.com';

const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE_URL = configuredUrl || PRODUCTION_API_URL;
