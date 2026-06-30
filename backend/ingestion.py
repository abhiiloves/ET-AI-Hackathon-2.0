import io
from PyPDF2 import PdfReader


def extract_text_from_pdf(file_bytes):
    reader = PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text.strip()


def extract_text(filename, file_bytes):
    ext = filename.lower().split(".")[-1]
    if ext == "pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext in ("txt", "md"):
        return file_bytes.decode("utf-8", errors="ignore")
    else:
        # For xlsx/docx/images, fall back to raw decode attempt;
        # production version would add python-docx / openpyxl / OCR here.
        try:
            return file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            return ""
