// Change these values for environment-specific storefront branding.
export const appConfig = {
  environment: import.meta.env.VITE_APP_ENV || 'local',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
  announcement: import.meta.env.VITE_ANNOUNCEMENT || 'Baked fresh. Delivered with love.'
};
