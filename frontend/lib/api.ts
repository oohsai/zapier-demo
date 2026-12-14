import axios from "axios";
import { BACKEND_URL } from "@/app/config";

export const api = axios.create({ baseURL: `${BACKEND_URL}/api/v1` });

api.interceptors.request.use(config => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = token;
    return config;
});

api.interceptors.response.use(undefined, error => {
    if (error.response?.status === 403) {
        localStorage.removeItem("token");
        window.location.assign("/login");
    }
    return Promise.reject(error);
});

export function errorMessage(error: unknown) {
    return (axios.isAxiosError(error) && error.response?.data?.message) || "The request failed. Try again.";
}

export function webhookUrlPath(zap: { userId: number; id: string }) {
    return `/hooks/catch/${zap.userId}/${zap.id}`;
}

export interface Step {
    id: string;
    type: { id: string; name: string; image: string | null };
}

export interface Zap {
    id: string;
    userId: number;
    createdAt: string;
    action: (Step & { sortingOrder: number; metadata: Record<string, string> | null })[];
    trigger: Step;
}
