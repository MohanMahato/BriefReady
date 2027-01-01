
import re

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


app = FastAPI(title="BriefReady API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://briefready-zeta-ruby.vercel.app"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProjectRequest(BaseModel):
    request: str


def detect_project_type(text):
    text = text.lower()

    if any(word in text for word in [
        "e-commerce", "ecommerce", "online store",
        "shopping website", "online shopping"
    ]):
        return "E-commerce Website", "Online Shopping Platform"

    elif any(word in text for word in [
        "portfolio", "personal website",
        "personal portfolio"
    ]):
        return "Portfolio Website", "Personal Portfolio"

    elif any(word in text for word in [
        "blog", "articles", "news website"
    ]):
        return "Blog Website", "Content Publishing Website"

    elif any(word in text for word in [
        "landing page", "product landing"
    ]):
        return "Landing Page", "Landing Page Website"

    elif any(word in text for word in [
        "business", "company", "corporate"
    ]):
        return "Business Website", "Business Website"

    return "Website Project", "General Website"


def detect_timeline(text):
    months = (
        r"January|February|March|April|May|June|July|August|"
        r"September|October|November|December|"
        r"Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec"
    )

    pattern = (
        r"\b(?:ready\s+by|by|before|due\s+on|on)\s+"
        r"(\d{1,2}(?:st|nd|rd|th)?\s+"
        + r"(?:" + months + r")"
        + r"(?:\s+\d{4})?)\b"
    )

    match = re.search(pattern, text, re.IGNORECASE)

    if match:
        return match.group(1), match.group(0)

    return None, None


@app.get("/")
def home():
    return {
        "message": "BriefReady Backend is running!"
    }


@app.post("/analyze")
def analyze_project(data: ProjectRequest):

    request_text = data.request.strip()
    text = request_text.lower()

    if not request_text:
        return {
            "error": "Please enter a project request."
        }

    # Project identification

    project_type, project_category = detect_project_type(text)
    project_name = f"{project_type} Project"

    confirmed = []
    unclear = []
    missing = []
    questions = []
    checklist = []

    # Detect confirmed requirements and their original evidence

    requirement_patterns = [
        ("Homepage", [
            r"\bhomepage\b",
            r"\bhome\s+page\b"
        ]),
        ("Contact Page", [
            r"\bcontact\s+page\b",
            r"\bcontact\s+us\s+page\b"
        ]),
        ("About Page", [
            r"\babout\s+page\b",
            r"\babout\s+us\s+page\b"
        ]),
        ("Product Page", [
            r"\bproduct\s+page\b",
            r"\bproduct\s+details\s+page\b"
        ]),
        ("Login Page", [
            r"\blogin\s+page\b",
            r"\blog-in\s+page\b"
        ]),
        ("Dashboard", [
            r"\bdashboard\b"
        ]),
        ("Portfolio", [
            r"\bportfolio\b"
        ]),
        ("Shopping Cart", [
            r"\bshopping\s+cart\b",
            r"\bcart\b",
            r"\badd\s+to\s+cart\b"
        ]),
        ("Payment Option", [
            r"\bpayment\s+option\b",
            r"\bpayment\s+options\b",
            r"\bonline\s+payment\b",
            r"\bpayment\s+gateway\b",
            r"\bcheckout\b"
        ]),
        ("Search Feature", [
            r"\bsearch\s+feature\b",
            r"\bsearch\s+bar\b",
            r"\bsearch\s+functionality\b"
        ]),
        ("Registration Feature", [
            r"\bregistration\b",
            r"\bsign\s+up\b",
            r"\bsignup\b"
        ]),
        ("Admin Panel", [
            r"\badmin\s+panel\b",
            r"\badministrator\s+panel\b"
        ])
    ]

    for item_name, patterns in requirement_patterns:

        for pattern in patterns:
            match = re.search(pattern, text)

            if match:
                confirmed.append({
                    "item": item_name,
                    "evidence": match.group(0)
                })

                if item_name not in checklist:
                    checklist.append(item_name)

                break

    # Detect vague words

    vague_words = [
        "modern",
        "simple",
        "beautiful",
        "professional",
        "as soon as possible",
        "asap",
        "user-friendly"
    ]

    for word in vague_words:
        if word in text:
            unclear.append({
                "item": word,
                "evidence": word,
                "reason": (
                    "The exact meaning or expectation "
                    "is not defined."
                )
            })

    # Detect project timeline

    project_timeline, timeline_evidence = detect_timeline(text)

    if not project_timeline:
        missing.append("Project deadline")
        questions.append(
            "What is the expected project completion date?"
        )

    # Detect project budget

    has_budget = any(word in text for word in [
        "budget", "₹", "$", "rupees", "inr"
    ])

    if not has_budget:
        missing.append("Project budget")
        questions.append(
            "What is the planned project budget?"
        )

    # Detect design preferences

    has_design = any(word in text for word in [
        "design", "colour", "color",
        "branding", "theme", "layout"
    ])

    if not has_design:
        missing.append("Design preferences")
        questions.append(
            "Do you have any design or branding preferences?"
        )

    # Detect website content and assets

    content_words = [
        "content", "text", "images", "image",
        "photos", "photo", "product images",
        "pictures", "copy"
    ]

    has_content_information = any(
        word in text for word in content_words
    )

    if not has_content_information:
        missing.append("Website content")
        questions.append(
            "Who will provide the website text and images?"
        )

    # Detect content responsibility

    content_responsibility = "To be confirmed"

    if any(phrase in text for phrase in [
        "i will provide",
        "we will provide",
        "client will provide",
        "will provide product images",
        "will provide images"
    ]):
        content_responsibility = "Client will provide the mentioned content."

    elif any(phrase in text for phrase in [
        "you will provide",
        "developer will provide",
        "designer will provide"
    ]):
        content_responsibility = "Developer or designer will provide the mentioned content."

    return {
        "project_name": project_name,
        "project_type": project_type,
        "project_category": project_category,

        "original_request": request_text,

        "confirmed": confirmed,
        "unclear": unclear,
        "missing": missing,

        "checklist": checklist,
        "questions": questions,

        "project_timeline": project_timeline or "To be confirmed",
        "timeline_evidence": timeline_evidence,

        "content_responsibility": content_responsibility,

        "note": (
            "This is an initial rule-based analysis. "
            "Please review all results."
        )
    }
