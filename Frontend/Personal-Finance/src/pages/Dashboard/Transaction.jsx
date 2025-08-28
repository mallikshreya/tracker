import React, { useState } from "react";
import { useTransaction } from "../../hooks/useTransaction";

const UploadTransaction = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [password, setPassword] = useState("");
  const [excelFile, setExcelFile] = useState(null);
  const [error, setError] = useState("");

  const {
    transactions,
    status,
    loading,
    uploadPdf,
    uploadExcel,
  } = useTransaction();

  const handlePdfUpload = () => {
    setError("");
    if (!pdfFile) {
      return setError("No file selected. Please choose a PDF file.");
    }
    if (pdfFile.type !== "application/pdf") {
      return setError("Invalid file format. Please upload a valid PDF.");
    }
    uploadPdf(pdfFile, password);
  };

  const handleExcelUpload = () => {
    setError("");
    if (!excelFile) {
      return setError("No file selected. Please choose an Excel file.");
    }
    const validExcelTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (!validExcelTypes.includes(excelFile.type)) {
      return setError("Invalid file format. Please upload a valid Excel file (.xls or .xlsx).");
    }
    uploadExcel(excelFile);
  };

  return (
    <div className="p-6 max-w-xl mx-auto bg-white shadow-md rounded">
      <h2 className="text-2xl font-bold text-indigo-700 mb-4">Upload Bank PDF</h2>

      <input
        type="file"
        accept=".pdf"
        onChange={(e) => setPdfFile(e.target.files[0])}
        className="mb-2 w-full"
      />
      <input
        type="password"
        placeholder="PDF Password (optional)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mb-4 p-2 border w-full rounded"
      />
      <button
        onClick={handlePdfUpload}
        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 w-full mb-6"
        disabled={loading}
      >
        {loading ? "Converting..." : "Convert PDF to Excel"}
      </button>

      <h2 className="text-2xl font-bold text-indigo-700 mb-4">Upload Excel File</h2>

      <input
        type="file"
        accept=".xlsx, .xls"
        onChange={(e) => setExcelFile(e.target.files[0])}
        className="mb-4 w-full"
      />
      <button
        onClick={handleExcelUpload}
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full"
        disabled={loading}
      >
        {loading ? "Extracting..." : "Extract Transactions"}
      </button>

      {(error || status) && (
        <p className={`text-sm mt-4 ${error ? "text-red-600" : "text-gray-700"}`}>
          {error || status}
        </p>
      )}

      {transactions.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xl font-semibold mb-2">Extracted Transactions</h3>
          <ul className="text-sm space-y-2 max-h-96 overflow-y-auto border p-3 rounded bg-gray-50">
            {transactions.map((txn, index) => (
              <li key={index} className="border-b pb-2">
                <strong>{txn.date}</strong> – {txn.description} <br />
                Debit: ₹{txn.debit || 0} | Credit: ₹{txn.credit || 0} |{" "}
                <span className="font-semibold">Amount:</span> ₹{txn.amount} <br />
                <span className="text-indigo-600 font-medium">Category:</span> {txn.category || "Other"}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UploadTransaction;
