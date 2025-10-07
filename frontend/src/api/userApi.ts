import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

export interface RegisterData {
  username: string;
  email: string;
}

export interface ApiResponse {
  message: string;
}

export const userApi = {
  register: async (data: RegisterData): Promise<ApiResponse> => {
    const response = await axios.post(`${API_BASE_URL}/user/register`, data);
    return response.data;
  },

  verifyEmail: async (username: string, verificationToken: string): Promise<ApiResponse> => {
    const response = await axios.get(
      `${API_BASE_URL}/user/verify-email/${username}/${verificationToken}`
    );
    return response.data;
  },

  checkVerification: async (username: string): Promise<ApiResponse> => {
    const response = await axios.get(
      `${API_BASE_URL}/user/check-verification/${username}`
    );
    return response.data;
  },
};

