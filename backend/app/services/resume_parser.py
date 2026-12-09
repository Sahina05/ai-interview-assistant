from io import BytesIO
from pathlib import Path

from pypdf import PdfReader
from docx import Document


def extract_resume_text(file_bytes: bytes, filename: str):

    extension = Path(filename).suffix.lower()

    # Extract text from PDF
    if extension == ".pdf":

        pdf = PdfReader(BytesIO(file_bytes))

        text = ""

        for page in pdf.pages:

            page_text = page.extract_text() or ""

            text += page_text + "\n"

    # Extract text from DOCX
    elif extension == ".docx":

        document = Document(BytesIO(file_bytes))

        text = "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
        )

        # Also extract text from tables
        for table in document.tables:

            for row in table.rows:

                text += "\n" + " | ".join(
                    cell.text for cell in row.cells
                )

    else:

        raise ValueError(
            "Unsupported file format. Upload PDF or DOCX."
        )

    if not text.strip():

        raise ValueError(
            "No readable text found in the uploaded resume."
        )

    return text.strip()