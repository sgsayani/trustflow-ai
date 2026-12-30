
import re
from typing import Optional


def extract_structured_data(text: str) -> dict:
    """
    Extract important fields from a medical report.
    This is a rule-based prototype, not an LLM.
    """

    if not text or not text.strip():
        return {
            "success": False,
            "message": "No document text available.",
            "data": {},
        }

    def find_value(pattern: str) -> Optional[str]:
        match = re.search(
            pattern,
            text,
            re.IGNORECASE | re.MULTILINE,
        )
        return match.group(1).strip() if match else None

    # Extract patient information
    patient_name = find_value(
        r"Patient name\s+(.+?)\s+Date of birth"
    )

    date_of_birth = find_value(
        r"Date of birth\s+(.+?)(?:\s+Facility|\n)"
    )

    # Extract hospital information
    hospital_name = find_value(
        r"Facility\s+(.+?)\s+Report date"
    )

    report_date = find_value(
        r"Report date\s+(.+?)(?:\s+Admission date|\n)"
    )

    # Extract admission and discharge dates
    admission_date = find_value(
        r"Admission date\s+(.+?)\s+Discharge date"
    )

    discharge_date = find_value(
        r"Discharge date\s+(.+?)(?:\n|$)"
    )

    # Extract diagnosis
    diagnosis = find_value(
    r"example diagnosis recorded for this synthetic document is\s+([^.\n]+)"
)
   

    extracted_data = {
        "patient": {
            "name": patient_name,
            "date_of_birth": date_of_birth,
        },
        "hospital": {
            "name": hospital_name,
        },
        "medical_details": {
            "diagnosis": diagnosis,
        },
        "dates": {
            "report_date": report_date,
            "admission_date": admission_date,
            "discharge_date": discharge_date,
        },
    }

    # Identify fields that could not be extracted
    missing_fields = []

    for section_name, section in extracted_data.items():
        for field_name, value in section.items():
            if value is None:
                missing_fields.append(
                    f"{section_name}.{field_name}"
                )

    return {
        "success": True,
        "data": extracted_data,
        "missing_fields": missing_fields,
        "requires_review": len(missing_fields) > 0,
    }
