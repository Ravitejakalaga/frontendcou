// Simple authentication service
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const FRONTEND_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  if (!response.ok) {
    let errorMessage;
    try {
      if (contentType?.includes('application/json')) {
        const error = await response.json();
        errorMessage = error.detail || error.message;
      } else {
        errorMessage = await response.text();
      }
    } catch (e) {
      errorMessage = response.statusText;
    }
    throw new Error(errorMessage || 'Request failed');
  }
  
  if (contentType?.includes('application/json')) {
    return response.json();
  }
  return response.text();
};

const defaultHeaders = {
  'Content-Type': 'application/json',
  'Accept': 'application/json'
};

const isHomePage = () => {
  return typeof window !== 'undefined' && window.location.pathname === '/';
};

// Health check function
const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });
    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};

const makeRequest = async (url, options = {}) => {
  // Check backend health first
  if (!url.includes('github.com')) {
    const isHealthy = await checkBackendHealth();
    if (!isHealthy) {
      throw new Error('Backend server is not available. Please ensure it is running.');
    }
  }

  // Ensure URL is absolute
  const fullUrl = url.startsWith('http') ? url : `${API_URL}${url}`;
  
  const requestOptions = {
    ...options,
    credentials: 'include',
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  };

  try {
    console.log(`Making ${options.method || 'GET'} request to:`, fullUrl);
    const response = await fetch(fullUrl, requestOptions);
    
    // Log response details for debugging
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.status === 401) {
      throw new Error('Not authenticated');
    }
    
    return response;
  } catch (error) {
    console.error('Request error:', error);
    if (!navigator.onLine) {
      throw new Error('No internet connection - Please check your network');
    }
    if (error.message === 'Failed to fetch') {
      if (fullUrl.includes('github.com')) {
        throw new Error('Unable to connect to GitHub - Please try again');
      }
      throw new Error('Unable to connect to the server - Please ensure the backend is running');
    }
    throw error;
  }
};

const checkSession = () => {
  try {
    return document.cookie.includes('session=');
  } catch (error) {
    console.error('Error checking session:', error);
    return false;
  }
};

const clearSession = () => {
  // Let the backend handle cookie clearing
  // The logout endpoint will clear the cookie with proper settings
};

export const auth = {
  async register(email, password, name) {
    try {
      const response = await makeRequest(`${API_URL}/api/auth/register`, {
        method: 'POST',
        body: JSON.stringify({ email, password, name })
      });
      
      return handleResponse(response);
    } catch (error) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed - Please try again');
    }
  },

  async login(email, password) {
    try {
      const response = await makeRequest(`${API_URL}/api/auth/login`, {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      return handleResponse(response);
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Login failed - Please check your credentials and try again');
    }
  },

  async logout() {
    try {
      const response = await makeRequest(`${API_URL}/api/auth/logout`, {
        method: 'POST'
      });
      
      return handleResponse(response);
    } catch (error) {
      console.error('Logout error:', error);
      throw new Error(error.message || 'Logout failed - Please try again');
    }
  },

  async getUser() {
    try {
      // Skip request if on home page and no session
      if (isHomePage() && !checkSession()) {
        return null;
      }

      const response = await makeRequest(`${API_URL}/api/auth/me`, {
        method: 'GET'
      });

      if (response.status === 401) {
        return null;
      }

      return handleResponse(response);
    } catch (error) {
      console.error('Failed to get user:', error);
      return null;
    }
  },

  async checkAuth() {
    try {
      // Skip auth check if on home page and no session
      if (window.location.pathname === '/' && !checkSession()) {
        return { authenticated: false, user: null };
      }

      const user = await this.getUser();
      return {
        authenticated: !!user,
        user
      };
    } catch (error) {
      console.error('Auth check failed:', error);
      // Only return false for auth errors, throw other errors
      if (error.message === 'Not authenticated') {
        return { authenticated: false, user: null };
      }
      throw error;
    }
  },

  async loginWithGitHub() {
    try {
      // Generate cryptographically secure state
      const state = Array.from(crypto.getRandomValues(new Uint8Array(16)))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
      
      // Store state and current path
      sessionStorage.setItem('oauth_state', state);
      sessionStorage.setItem('redirect_path', window.location.pathname);
      
      // GitHub OAuth URL parameters
      const params = new URLSearchParams({
        client_id: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
        redirect_uri: `${FRONTEND_URL}/api/auth/github/callback`,
        state,
        scope: 'read:user user:email'
      });

      // Redirect to GitHub
      window.location.href = `https://github.com/login/oauth/authorize?${params}`;
    } catch (error) {
      console.error('Failed to initiate GitHub login:', error);
      throw new Error('Failed to start GitHub login - Please try again');
    }
  },

  async handleGitHubCallback(code, state) {
    try {
      // Verify state
      const storedState = sessionStorage.getItem('oauth_state');
      if (!storedState || state !== storedState) {
        throw new Error('Invalid state - Please try logging in again');
      }
      
      // Clear stored state immediately
      sessionStorage.removeItem('oauth_state');
      
      // Get stored redirect path
      const redirectPath = sessionStorage.getItem('redirect_path') || '/dashboard';
      sessionStorage.removeItem('redirect_path');
      
      // Exchange code for access token
      const response = await makeRequest('/api/auth/github/callback', {
        method: 'POST',
        body: JSON.stringify({ code, state })
      });
      
      if (!response.ok) {
        throw new Error(await handleResponse(response));
      }
      
      // Redirect to auth callback page
      window.location.href = `${FRONTEND_URL}/auth-callback?redirect=${encodeURIComponent(redirectPath)}`;
    } catch (error) {
      console.error('GitHub callback error:', error);
      window.location.href = `${FRONTEND_URL}/?error=${encodeURIComponent(error.message || 'GitHub login failed - Please try again')}`;
    }
  },

  async loginWithFacebook() {
    try {
      // Get current path for redirect
      const currentPath = window.location.pathname;
      
      // Redirect to Facebook OAuth endpoint
      window.location.href = `/api/auth/facebook?path=${encodeURIComponent(currentPath)}`;
    } catch (error) {
      console.error('Failed to initiate Facebook login:', error);
      throw new Error('Failed to start Facebook login - Please try again');
    }
  },

  async handleFacebookCallback(code, state) {
    try {
      // Exchange code for access token
      const response = await makeRequest('/api/auth/facebook/callback', {
        method: 'POST',
        body: JSON.stringify({ code, state })
      });
      
      if (!response.ok) {
        throw new Error(await handleResponse(response));
      }
      
      // Get stored redirect path from state or default to dashboard
      const redirectPath = state || '/dashboard';
      
      // Redirect to auth callback page
      window.location.href = `${FRONTEND_URL}/auth-callback?redirect=${encodeURIComponent(redirectPath)}`;
    } catch (error) {
      console.error('Facebook callback error:', error);
      window.location.href = `${FRONTEND_URL}/?error=${encodeURIComponent(error.message || 'Facebook login failed - Please try again')}`;
    }
  }
}; 