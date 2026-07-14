import { create } from "zustand";
import { loginRequest, registerRequest, getMe, logoutRequest } from "../api/auth";
import { saveTokens, clearTokens } from "../api/client";

export const useAuthStore = create((set, get) => ({
  token: localStorage.getItem("halqa_token"),
  user: null,

  login: async (email, password) => {
    const tokens = await loginRequest(email, password); // access + refresh
    saveTokens(tokens);
    set({ token: tokens.access_token });
    set({ user: await getMe() });
  },

  register: async (fields) => {
    await registerRequest(fields);
    await get().login(fields.email, fields.password);
  },

  // rehydrate user after a page refresh (tokens survive in localStorage, user doesn't)
  loadUser: async () => {
    if (!get().token || get().user) return;
    try {
      set({ user: await getMe() });
    } catch {
      get().logout();
    }
  },

  setUser: (user) => set({ user }),

  logout: async () => {
    try {
      await logoutRequest();
    } catch {
      // revocation is best-effort — always clear local state
    }
    clearTokens();
    set({ token: null, user: null });
  },
}));
