const apiBaseUrl =
  window.EMS_CONFIG?.apiBaseUrl ||
  process.env.REACT_APP_API_BASE_URL ||
  "/api";

export default apiBaseUrl;
