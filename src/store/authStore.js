import { create } from "zustand";
import { loginRequest, registerRequest, getMe } from "../api/auth";

export const useAuthStore = create((set, get) => ({
  token: localStorage.getItem("halqa_token"),
  user: null,

  login: async (email, password) => {
    const { access_token } = await loginRequest(email, password);
    localStorage.setItem("halqa_token", access_token);
    set({ token: access_token });
    set({ user: await getMe() });
  },

  register: async (fields) => {
    await registerRequest(fields);
    await get().login(fields.email, fields.password);
  },

  // rehydrate user after a page refresh (token survives in localStorage, user doesn't)
  loadUser: async () => {
    if (!get().token || get().user) return;
    try {
      set({ user: await getMe() });
    } catch {
      get().logout();
    }
  },

  setUser: (user) => set({ user }),

  logout: () => {
    localStorage.removeItem("halqa_token");
    set({ token: null, user: null });
  },
}));
