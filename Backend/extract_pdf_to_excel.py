import sys
import pdfplumber  # type: ignore
import pandas as pd  # type: ignore
import re

pdf_path = sys.argv[1]
excel_path = sys.argv[2]
password = sys.argv[3] if len(sys.argv) > 3 else None

all_data = []
expected_columns = ['date', 'details', 'cheque', 'debit', 'credit', 'balance', 'withdrawals', 'deposits']

# Simple merchant keywords → category mapping
merchant_categories = {
    "amazon": "Shopping",
    "flipkart": "Shopping",
    "myntra": "Shopping",
    "swiggy": "Food",
    "zomato": "Food",
    "uber": "Transport",
    "ola": "Transport",
    "irctc": "Travel",
    "indigo": "Travel",
    "airindia": "Travel",
    "electricity": "Utilities",
    "airtel": "Utilities",
    "vodafone": "Utilities",
    "paytm": "Wallet",
    "phonepe": "Wallet",
    "google": "Wallet",
    "axis": "Bank Transfer",
    "hdfc": "Bank Transfer",
    "sbi": "Bank Transfer",
    "setu": "UPI Transfer",
    "netflix": "Entertainment"

}

def clean_details(text):
    if not isinstance(text, str):
        return text
    match = re.search(r'UPI(?:\/[A-Z]+)?\/[\w\d]+\/([\w\s.]+)\/', text)
    if match:
        return match.group(1).strip()
    return text.strip()

def categorize_merchant(text):
    if not isinstance(text, str):
        return "Other"
    lowered = text.lower()
    for keyword, category in merchant_categories.items():
        if keyword in lowered:
            return category
    return "Other"

with pdfplumber.open(pdf_path, password=password) as pdf:
    for page in pdf.pages:
        tables = page.extract_tables()
        for table in tables:
            if table:
                df = pd.DataFrame(table[1:], columns=table[0])
                df.columns = [col.strip().lower() for col in df.columns]
                df.rename(columns={"description": "details"}, inplace=True)

                selected_columns = [col for col in expected_columns if col in df.columns]
                if selected_columns:
                    df = df[selected_columns]

                    # Clean and categorize details
                    if "details" in df.columns:
                        df["details"] = df["details"].apply(clean_details)
                        df["category"] = df["details"].apply(categorize_merchant)

                    all_data.append(df)

if all_data:
    final_df = pd.concat(all_data, ignore_index=True)
    final_df.to_excel(excel_path, index=False)
    print("Excel saved to:", excel_path)
else:
    print("No tables with expected columns found")
    sys.exit(1)
