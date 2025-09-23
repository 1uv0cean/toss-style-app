import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
    this.loadToken();
  }

  private async loadToken() {
    try {
      this.token = await AsyncStorage.getItem('accessToken');
    } catch (error) {
      console.error('Failed to load token:', error);
    }
  }

  private async setToken(token: string) {
    this.token = token;
    await AsyncStorage.setItem('accessToken', token);
  }

  private async clearToken() {
    this.token = null;
    await AsyncStorage.removeItem('accessToken');
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      // Ensure token is loaded for requests that need authentication
      if (!this.token) {
        await this.loadToken();
      }

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (this.token) {
        headers['Authorization'] = `Bearer ${this.token}`;
      }

      console.log('API Request:', {
        url: `${this.baseUrl}${endpoint}`,
        method: options.method || 'GET',
        hasAuth: !!this.token
      });

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      console.log('API Response:', {
        status: response.status,
        ok: response.ok,
        data
      });

      if (!response.ok) {
        return { error: data.error || data.message || 'Request failed' };
      }

      return { data };
    } catch (error) {
      console.error('API request failed:', error);
      return { error: 'Network request failed' };
    }
  }

  // Auth APIs
  async register(email: string, password: string, username: string) {
    const response = await this.request(API_ENDPOINTS.REGISTER, {
      method: 'POST',
      body: JSON.stringify({ email, password, username }),
    });

    return response;
  }

  async login(email: string, password: string) {
    const response = await this.request(API_ENDPOINTS.LOGIN, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.data?.tokens?.accessToken) {
      await this.setToken(response.data.tokens.accessToken);
      await AsyncStorage.setItem('refreshToken', response.data.tokens.refreshToken);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response;
  }

  async logout() {
    await this.clearToken();
    await AsyncStorage.removeItem('refreshToken');
    await AsyncStorage.removeItem('user');
  }

  async verifyEmail(email: string, code: string) {
    const response = await this.request(API_ENDPOINTS.VERIFY_EMAIL, {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });

    return response;
  }

  async resendVerificationCode(email: string) {
    const response = await this.request(API_ENDPOINTS.RESEND_CODE, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });

    return response;
  }

  // Questions APIs
  async getQuestions(category?: string, limit: number = 20) {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    params.append('limit', limit.toString());

    return this.request(`${API_ENDPOINTS.QUESTIONS}?${params}`);
  }

  async getQuestionById(id: string) {
    return this.request(API_ENDPOINTS.QUESTION_BY_ID(id));
  }

  async createQuestion(questionData: {
    title: string;
    description?: string;
    options: Array<{ text: string; image?: string }>;
    category: string;
    bounty: number;
    images?: string[];
  }) {
    return this.request(API_ENDPOINTS.QUESTIONS, {
      method: 'POST',
      body: JSON.stringify(questionData),
    });
  }

  async vote(questionId: string, optionId: string) {
    return this.request(API_ENDPOINTS.VOTE(questionId), {
      method: 'POST',
      body: JSON.stringify({ optionId }),
    });
  }

  // User APIs
  async getProfile() {
    return this.request(API_ENDPOINTS.PROFILE);
  }

  async getTransactions(limit: number = 20) {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());

    return this.request(`${API_ENDPOINTS.TRANSACTIONS}?${params}`);
  }

  async requestWithdrawal(amount: number, bankAccount?: string) {
    return this.request(API_ENDPOINTS.WITHDRAW, {
      method: 'POST',
      body: JSON.stringify({ amount, bankAccount }),
    });
  }

  // Image upload to S3
  async uploadImage(uri: string, key: string): Promise<string> {
    try {
      // In production, you'd want to get a pre-signed URL from your backend
      // For now, we'll just return the CloudFront URL
      // This is a placeholder - implement actual S3 upload logic
      return `${API_CONFIG.CLOUDFRONT_URL}/${key}`;
    } catch (error) {
      console.error('Image upload failed:', error);
      throw error;
    }
  }
}

export default new ApiService();