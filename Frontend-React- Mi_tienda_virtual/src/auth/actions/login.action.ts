import { tiendaApi } from "@/api/tiendaApi";
import type { AuthResponse } from "../interfaces/auth.response";

export const loginAction = async (
  email: string,
  password: string,
  turnstileToken: string,
): Promise<AuthResponse> => {
  const { data } = await tiendaApi.post<AuthResponse>("/auth/login", {
    email,
    password,
    turnstileToken,
  });

  return data;
};
