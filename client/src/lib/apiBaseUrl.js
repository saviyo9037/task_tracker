const LOCAL_API_BASE_URL = 'http://localhost:5000/api';

export function resolveApiBaseUrl({ isVercelBuild, configuredBaseUrl }) {
  if (isVercelBuild) return '/api';
  return configuredBaseUrl || LOCAL_API_BASE_URL;
}
