// src/hooks/useTransaction.js
import { useState } from "react";
import { BASE_URL, API_PATHS } from "../Utils/API"; // Adjust path as needed

export const useTransaction = () => {
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const uploadPdf = async (pdfFile, password) => {
    if (!pdfFile) return setStatus("Please select a PDF file.");

    setLoading(true);
    setStatus("Converting PDF...");

    const formData = new FormData();
    formData.append("pdf", pdfFile);
    formData.append("password", password);

    try {
      const response = await fetch(`${BASE_URL}${API_PATHS.DASHBOARD.UPLOAD.PDF_TO_EXCEL}`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.details || "PDF conversion failed.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "transactions.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setStatus("PDF converted. Download ready. Upload Excel to continue.");
    } catch (error) {
      console.error("PDF Upload Error:", error);
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const uploadExcel = async (excelFile) => {
    if (!excelFile) return setStatus("Please select an Excel file.");

    setLoading(true);
    setStatus("Extracting transactions...");

    const formData = new FormData();
    formData.append("excel", excelFile);

    try {
      const response = await fetch(`${BASE_URL}${API_PATHS.DASHBOARD.UPLOAD.EXCEL_TO_TRANSACTIONS}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to extract transactions.");

      const result = await response.json();
      setTransactions(result.transactions || []);
      setStatus(`Found ${result.count} transactions. ${result.message || "Saved to DB."}`);
    } catch (error) {
      console.error("Excel Upload Error:", error);
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return {
    transactions,
    status,
    loading,
    uploadPdf,
    uploadExcel,
  };
};
