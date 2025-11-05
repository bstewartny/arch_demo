// Simple JWT authentication service
import axios from 'axios';

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user_id: string;
  username: string;
  is_admin: boolean;
}

interface UserInfo {
  user_id: string;
  username: string;
  is_admin: boolean;
}

class AuthService {
  private token: string | null = null;
  private userInfo: UserInfo | null = null;
  private tokenExpiry: Date | null = null;

  constructor() {
    // Load token from localStorage on initialization
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const storedToken = localStorage.getItem('auth_token');
    const storedUserInfo = localStorage.getItem('user_info');
    const storedExpiry = localStorage.getItem('token_expiry');

    if (storedToken && storedUserInfo && storedExpiry) {
      const expiryDate = new Date(storedExpiry);
      if (expiryDate > new Date()) {
        this.token = storedToken;
        this.userInfo = JSON.parse(storedUserInfo);
        this.tokenExpiry = expiryDate;
      } else {
        // Token expired, clear storage
        this.clearStorage();
      }
    }
  }

  private saveToStorage(): void {
    if (this.token && this.userInfo && this.tokenExpiry) {
      localStorage.setItem('auth_token', this.token);
      localStorage.setItem('user_info', JSON.stringify(this.userInfo));
      localStorage.setItem('token_expiry', this.tokenExpiry.toISOString());
    }
  }

  private clearStorage(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_info');
    localStorage.removeItem('token_expiry');
    this.token = null;
    this.userInfo = null;
    this.tokenExpiry = null;
  }

  async login(username: string, password: string): Promise<boolean> {
    try {
      const response = await axios.post<LoginResponse>('/auth/login', {
        username,
        password,
      });

      const data = response.data;

      this.token = data.access_token;
      this.userInfo = {
        user_id: data.user_id,
        username: data.username,
        is_admin: data.is_admin,
      };

      // Calculate token expiry
      this.tokenExpiry = new Date();
      this.tokenExpiry.setSeconds(this.tokenExpiry.getSeconds() + data.expires_in);

      // Save to localStorage
      this.saveToStorage();

      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  }

  logout(): void {
    this.clearStorage();
    // Redirect to home page
    window.location.href = '/';
  }

  isAuthenticated(): boolean {
    if (!this.token || !this.tokenExpiry) {
      return false;
    }

    // Check if token is expired
    if (this.tokenExpiry <= new Date()) {
      this.clearStorage();
      return false;
    }

    return true;
  }

  getToken(): string | null {
    if (this.isAuthenticated()) {
      return this.token;
    }
    return null;
  }

  getUserInfo(): UserInfo | null {
    if (this.isAuthenticated()) {
      return this.userInfo;
    }
    return null;
  }

  // Setup axios interceptor to add auth header and handle 401s
  setupAxiosInterceptors(): void {
    // Request interceptor to add token
    axios.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle 401s
    axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          // Clear auth and redirect to login
          this.clearStorage();
          window.location.href = '/';
        }
        return Promise.reject(error);
      }
    );
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;