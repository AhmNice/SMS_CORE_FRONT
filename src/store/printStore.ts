import { create } from "zustand";
import { handleRequest } from "../lib/request";
import api from "../lib/axios";

export interface PrintStoreState {
  loading: boolean;
  error: string | null;
}

export interface ReportCardPrintParams {
  admissionNumber: string;
  academicSessionId: string;
  termId: string;
  classArmId: string;
}

const initialState: PrintStoreState = {
  loading: false,
  error: null,
};

export interface PrintStoreActions {
  getReportCard: (params: ReportCardPrintParams) => Promise<void>;
}

export const usePrintStore = create<PrintStoreState & PrintStoreActions>(
  (set) => ({
    ...initialState,
    getReportCard: async (payload: ReportCardPrintParams) => {
  set({ loading: true, error: null });

  try {

    const response = await api.get(
      `/print/report-card/${payload.admissionNumber}/${payload.academicSessionId}/${payload.termId}/${payload.classArmId}`,
      {
        responseType: "blob",
      }
    );


    if (!(response.data instanceof Blob)) {
      throw new Error("Response payload was not a valid file binary container.");
    }

    const blob = new Blob([response.data], { type: "application/pdf" });
    const downloadUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.setAttribute("download", `${payload.admissionNumber}_report_card.pdf`);
    document.body.appendChild(link);

    link.click();

    
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);

    set({ loading: false });

  } catch (error: any) {
    console.error("💥 Direct Download Error Trace:", error);

    let errorMessage = "Failed to download report card.";

    // Parse error messages out of the blob if the server rejected the transaction
    if (error.response?.data instanceof Blob) {
      try {
        const errorText = await error.response.data.text();
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson?.message || errorMessage;
      } catch {
        errorMessage = "A server rendering exception occurred.";
      }
    } else {
      errorMessage = error.response?.data?.message || error.message || errorMessage;
    }

    set({ loading: false, error: errorMessage });
  }
},
  }),
);
