import { createContext } from "react";
import type { AppUser } from "../types/movie";

export interface AuthContextProps {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AppUser>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext({} as AuthContextProps);
