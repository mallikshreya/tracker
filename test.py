from pypdf import PdfReader, PdfWriter
import pdfplumber
import pandas as pd 
import getpass
import io
import os

# === Input and output paths ===
locked_pdf_path = r"C:\Users\malli\Downloads\Dummy-Bank-Statement.pdf"
excel_output_path = "transactions_with_balance.xlsx"

# === Step 1: Prompt for password ===
pdf_password = getpass.getpass("Enter PDF password: ")

# === Step 2: Decrypt and load into memory ===
if not os.path.exists(locked_pdf_path):
    print("File not found:", locked_pdf_path)
    exit()

reader = PdfReader(locked_pdf_path)
if reader.is_encrypted:
    try:
        reader.decrypt(pdf_password)
    except Exception as e:
        print("Failed to decrypt PDF:", e)
        exit()

# Create in-memory buffer for decrypted PDF
writer = PdfWriter()
for page in reader.pages:
    writer.add_page(page)

buffer = io.BytesIO()
writer.write(buffer)
buffer.seek(0)

# === Step 3: Extract table data using pdfplumber ===
all_data = []
expected_columns = ['date', 'description', 'cheque', 'debit', 'credit', 'balance', 'withdrawals', 'deposits']

with pdfplumber.open(buffer) as pdf:
    for page in pdf.pages:
        tables = page.extract_tables()
        for table in tables:
            if table:
                df = pd.DataFrame(table[1:], columns=table[0])
                df.columns = [col.strip().lower() for col in df.columns]
                selected_columns = [col for col in expected_columns if col in df.columns]

                if selected_columns:
                    df = df[selected_columns]
                    all_data.append(df)

# === Step 4: Export to Excel ===
if all_data:
    final_df = pd.concat(all_data, ignore_index=True)
    final_df.to_excel(excel_output_path, index=False)
    print("Excel saved to:", excel_output_path)
else:
    print("No tables with expected columns were found in the PDF.")
