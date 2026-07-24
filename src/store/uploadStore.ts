import { create } from "zustand";
import { handleRequest } from "../lib/request";
import api from "../lib/axios";
import axios from "../lib/axios";
interface CloudinarySignatureResponse {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
}

interface UploadStoreState {
  loading: boolean;
  error: string | null;
}
interface UploadStoreActions {
  getCloudinarySignature: (
    folder: string,
  ) => Promise<CloudinarySignatureResponse | null>;
  uploadImageToCloudinary: (
    file: File,
    signatureData: CloudinarySignatureResponse,
  ) => Promise<{ success: boolean; message: string; url?: string } | null>;
}

const initialState: UploadStoreState = {
  loading: false,
  error: null,
};

export const useUploadStore = create<UploadStoreState & UploadStoreActions>()(
  (set) => ({
    ...initialState,
    getCloudinarySignature: async (folder: string) => {
      set({ loading: true, error: null });
      let response: CloudinarySignatureResponse | null | boolean = null;
      await handleRequest({
        request: () => api.post("/upload/cloudinary/signature", { folder }),
        onSuccess: (data) => {
          set({ loading: false });
          response = data.data as CloudinarySignatureResponse;
        },
        onError: (error) => {
          set({ loading: false, error: error.message });
          return false;
        },
        showToast: false,
      });
      return response;
    },
    uploadImageToCloudinary: async (
      file: File,
      signatureData: CloudinarySignatureResponse,
    ) => {
      set({ loading: true, error: null });

      try {
        const formData = new FormData();

        formData.append("file", file);
        formData.append("api_key", signatureData.apiKey);
        formData.append("timestamp", String(signatureData.timestamp));
        formData.append("signature", signatureData.signature);
        formData.append("folder", signatureData.folder);

        const { data } = await axios.post(
          `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
            withCredentials: false,
          },
        );

        set({ loading: false });

        return {
          success: true,
          message: "Image uploaded successfully",
          url: data.secure_url,
        };
      } catch (error: any) {
        console.error("Cloudinary upload error:", error?.response?.data);

        set({
          loading: false,
          error:
            error?.response?.data?.error?.message ||
            error?.message ||
            "Upload failed",
        });

        return {
          success: false,
          message:
            error?.response?.data?.error?.message || "Image upload failed",
        };
      }
    },
  }),
);
