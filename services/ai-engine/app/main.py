
from io import BytesIO

from fastapi import FastAPI, File, HTTPException, UploadFile
from pypdf import PdfReader
from pydantic import BaseModel, Field

from app.services.document_classifier import classify_document
from app.services.structured_extractor import extract_structured_data

# --------------------------------------------------
# Application configuration
# --------------------------------------------------

app = FastAPI(
    title="TrustFlow AI Engine",
    description="AI-powered insurance document processing service",
    version="0.2.0",
)


# --------------------------------------------------
# Request models
# --------------------------------------------------

class ClassificationRequest(BaseModel):
    extracted_text: str = Field(
        ...,
        min_length=1,
        description="Extracted text from an insurance document",
    )


# --------------------------------------------------
# Health check
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "trustflow-ai-engine",
    }


# --------------------------------------------------
# PDF text extraction
# --------------------------------------------------

@app.post("/api/v1/documents/extract")
async def extract_document(file: UploadFile = File(...)):

    # Validate file type
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF documents are supported.",
        ) 

    try:
        # Read uploaded file
        content = await file.read()

        # Limit file size to 10 MB
        if len(content) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="File size must not exceed 10 MB.",
            )

        # Validate PDF signature
        if not content.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file.",
            )

        # Read PDF
        reader = PdfReader(
            BytesIO(content),
            strict=False,
        )

        # Reject encrypted PDFs
        if reader.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Encrypted PDFs are not supported.",
            )

        extracted_pages = []

        # Extract text page by page
        for page_number, page in enumerate(
            reader.pages,
            start=1,
        ):
            text = page.extract_text() or ""

            extracted_pages.append(
                {
                    "page": page_number,
                    "text": text.strip(),
                }
            )

        # Combine extracted page text
        full_text = "\n\n".join(
            page["text"]
            for page in extracted_pages
        )

        return {
            "file_name": file.filename,
            "total_pages": len(reader.pages),
            "extracted_text": full_text,
            "pages": extracted_pages,
            "text_length": len(full_text),
            "extraction_status": (
                "SUCCESS"
                if full_text.strip()
                else "NO_TEXT_FOUND"
            ),
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=422,
            detail="Unable to process this PDF document.",
        ) from error

    finally:
        await file.close()


# --------------------------------------------------
# Document classification
# --------------------------------------------------

@app.post("/api/v1/documents/classify")
async def classify_document_endpoint(
    request: ClassificationRequest,
):
    try:
        result = classify_document(
            request.extracted_text
        )

        return {
            "success": True,
            **result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Document classification failed.",
        ) from error

class StructuredExtractionRequest(BaseModel):
    extracted_text: str


@app.post("/api/v1/documents/structured-extract")
async def structured_extract_document(
    request: StructuredExtractionRequest,
):
    try:
        result = extract_structured_data(
            request.extracted_text
        )

        return result

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Structured data extraction failed.",
        ) from error
