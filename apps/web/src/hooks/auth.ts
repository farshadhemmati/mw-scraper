/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { API } from "../utils/constants";

interface User {
  id: string;
  email: string;
}

interface AuthResponse {
  data: {
    token: string;
    user: User;
  };
}

interface SessionResponse {
  data: {
    user: User;
  };
}

interface AuthError {
  error: string;
  message: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getToken = (): string | null => {
    return localStorage.getItem("auth_token");
  };

  const setToken = (token: string): void => {
    localStorage.setItem("auth_token", token);
  };

  const removeToken = (): void => {
    localStorage.removeItem("auth_token");
  };

  const register = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        API.BASE_URL() +
          API.ENDPOINTS.AUTH.BASE_URL() +
          API.ENDPOINTS.AUTH.REGISTER(),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      if (!response.ok) {
        const errorData: AuthError = await response.json();
        throw new Error(errorData.message || "Registration failed");
      }

      const data: AuthResponse = await response.json();
      setToken(data.data.token);
      setUser(data.data.user);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        API.BASE_URL() +
          API.ENDPOINTS.AUTH.BASE_URL() +
          API.ENDPOINTS.AUTH.LOGIN(),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      if (!response.ok) {
        const errorData: AuthError = await response.json();
        throw new Error(errorData.message || "Login failed");
      }

      const data: AuthResponse = await response.json();
      setToken(data.data.token);
      setUser(data.data.user);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const checkSession = async (): Promise<boolean> => {
    try {
      setLoading(true);
      const token = getToken();

      if (!token) {
        setUser(null);
        return false;
      }

      const response = await fetch(
        API.BASE_URL() +
          API.ENDPOINTS.AUTH.BASE_URL() +
          API.ENDPOINTS.AUTH.SESSION(),

        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        removeToken();
        setUser(null);
        return false;
      }

      const data: SessionResponse = await response.json();
      setUser(data.data.user);
      return true;
    } catch (_err) {
      removeToken();
      setUser(null);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = (): void => {
    removeToken();
    setUser(null);
    setError(null);
  };

  useEffect(() => {
    checkSession();
  }, []);

  return {
    user,
    loading,
    error,
    register,
    login,
    logout,
    checkSession,
    isAuthenticated: !!user,
  };
};
