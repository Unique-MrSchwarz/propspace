class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('propspace_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(endpoint, config);
    let data = null;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    }

    if (!response.ok) {
      const errMsg = (data && data.message) || response.statusText || 'An error occurred';
      const errors = data && data.errors;
      
      // If unauthorized/token expired, clear user state
      if (response.status === 401) {
        localStorage.removeItem('propspace_token');
        localStorage.removeItem('propspace_user');
        
        // Dispatch custom event to notify components (like AuthContext)
        window.dispatchEvent(new Event('auth-unauthorized'));
      }

      throw new ApiError(errMsg, response.status, errors);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error('Fetch execution error:', error);
    throw new ApiError(error.message || 'Network connection failed, check server state.', 500);
  }
};

const api = {
  get: (endpoint, headers) => apiCall(endpoint, { method: 'GET', headers }),
  post: (endpoint, body, headers) => apiCall(endpoint, { method: 'POST', body, headers }),
  put: (endpoint, body, headers) => apiCall(endpoint, { method: 'PUT', body, headers }),
  delete: (endpoint, headers) => apiCall(endpoint, { method: 'DELETE', headers }),
};

export default api;
export { ApiError };
