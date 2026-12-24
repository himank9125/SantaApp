import { Platform } from "react-native";

import { apiRequest } from "@/services/api-client";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@/types/auth";

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload,
      skipAuth: true,
    });
  },

  async register(payload: RegisterRequest): Promise<AuthResponse> {
    const formData = new FormData();
    formData.append("name", payload.name.trim());
    formData.append("email", payload.email.trim().toLowerCase());
    formData.append("password", payload.password);
    formData.append("teamName", payload.teamName.trim());
    formData.append("wishlist", payload.wishlist.trim());

    if (payload.profilePicture) {
      if (Platform.OS === "web") {
        // On web, FormData requires an actual Blob/File rather than { uri, name, type }
        const response = await fetch(payload.profilePicture.uri);
        const blob = await response.blob();
        formData.append("profilePicture", blob, payload.profilePicture.name);
      } else {
        // On iOS/Android, React Native FormData accepts { uri, name, type }
        formData.append("profilePicture", {
          uri: payload.profilePicture.uri,
          name: payload.profilePicture.name,
          type: payload.profilePicture.type,
        } as unknown as Blob);
      }
    }

    return apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: formData,
      isMultipart: true,
      skipAuth: true,
    });
  },
};
