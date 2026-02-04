from fastapi import FastAPI, Form, UploadFile, File, Request
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
import requests
import json
import os
import redis
import hashlib
import re
from bs4 import BeautifulSoup
import yt_dlp

app = FastAPI()

# -------------------------------------------------
# CORS (Allow Website + Extension)
# -------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten later for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------
# ENV VARIABLES
# -------------------------------------------------
GEMINI_KEY = os.getenv("GEMINI_KEY")
SEARCH_KEY = os.getenv("SEARCH_KEY")
SEARCH_CX = os.getenv("SEARCH_CX")

client = genai.Client(api_key=GEMINI_KEY)
MODEL_ID = "gemini-flash-latest"

# -------------------------------------------------
# REDIS CACHE (24 HOURS)
# -------------------------------------------------
REDIS_HOST = os.getenv("REDIS_HOST", "redis")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))

try:
    redis_client = redis.Redis(
        host=REDIS_HOST,
        port=REDIS_PORT,
        decode_responses=True
    )
    redis_client.ping()
    REDIS_AVAILABLE = True
    print("✅ Redis Connected")
except Exception as e:
    REDIS_AVAILABLE = False
    print("⚠️ Redis not available:", e)

CACHE_TTL = 60 * 60 * 24


def generate_cache_key(data: str) -> str:
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


def get_cached_result(key: str):
    if not REDIS_AVAILABLE:
        return None
    try:
        cached = redis_client.get(key)
        if cached:
            print("⚡ CACHE HIT")
            return json.loads(cached)
        print("❌ CACHE MISS")
        return None
    except:
        return None


def set_cached_result(key: str, value: dict):
    if REDIS_AVAILABLE:
        redis_client.setex(key, CACHE_TTL, json.dumps(value))


# -------------------------------------------------
# URL EXTRACTION
# -------------------------------------------------
def extract_from_url(url: str):
    if "youtube.com" in url or "youtu.be" in url:
        try:
            ydl_opts = {"skip_download": True, "quiet": True}
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=False)
                return info.get("description", "")
        except:
            return ""

    try:
        response = requests.get(url, timeout=10)
        soup = BeautifulSoup(response.text, "html.parser")
        paragraphs = soup.find_all("p")
        text = " ".join(p.get_text() for p in paragraphs)
        return text[:15000]
    except:
        return ""


def fetch_live_news(query):
    url = f"https://www.googleapis.com/customsearch/v1?key={SEARCH_KEY}&cx={SEARCH_CX}&q={query}"
    try:
        res = requests.get(url).json()
        return [
            {"title": i["title"], "link": i["link"], "snippet": i["snippet"]}
            for i in res.get("items", [])[:5]
        ]
    except:
        return []


# -------------------------------------------------
# ROOT
# -------------------------------------------------
@app.get("/")
async def root():
    return {
        "status": "online",
        "cache_enabled": REDIS_AVAILABLE
    }


# -------------------------------------------------
# ANALYZE (Supports Website + Extension)
# -------------------------------------------------
@app.post("/analyze")
async def analyze_content(
    request: Request,
    text: str = Form(None),
    file: UploadFile = File(None),
    url: str = Form(None),
    brief: str = Form("false")
):
    try:

        # -----------------------------------------
        # Handle JSON requests (Extension)
        # -----------------------------------------
        if request.headers.get("content-type", "").startswith("application/json"):
            body = await request.json()
            text = body.get("text")
            url = body.get("url")
            brief = body.get("brief", "false")

        brief_mode = str(brief).lower() in ("true", "1", "yes")

        input_parts = []
        raw_cache_input = ""

        # -----------------------------------------
        # INPUT HANDLING
        # -----------------------------------------
        if url:
            extracted_text = extract_from_url(url)
            if not extracted_text:
                return {"error": "Unable to extract content from URL"}
            input_parts.append(extracted_text)
            raw_cache_input = url

        elif text:
            input_parts.append(text)
            raw_cache_input = text

        elif file:
            content = await file.read()
            input_parts.append(
                types.Part.from_bytes(
                    data=content,
                    mime_type=file.content_type
                )
            )
            raw_cache_input = hashlib.sha256(content).hexdigest()

        else:
            return {"error": "No input provided"}

        # -----------------------------------------
        # CACHE CHECK
        # -----------------------------------------
        cache_key = generate_cache_key(raw_cache_input + ("_brief" if brief_mode else ""))
        cached = get_cached_result(cache_key)
        if cached:
            return cached

        # -----------------------------------------
        # STEP 1: Language + Keywords
        # -----------------------------------------
        extraction_prompt = """
Detect primary language.
Extract 3 factual verification keywords in English.

Return ONLY JSON:
{
  "detected_lang": "Language",
  "search_query": "English keywords"
}
"""

        extraction_resp = client.models.generate_content(
            model=MODEL_ID,
            contents=[extraction_prompt] + input_parts
        )

        match = re.search(r"\{.*\}", extraction_resp.text, re.DOTALL)
        if not match:
            return {"error": "Keyword extraction failed"}

        extraction_data = json.loads(match.group())

        # -----------------------------------------
        # STEP 2: Evidence
        # -----------------------------------------
        live_links = fetch_live_news(extraction_data["search_query"])

        formatted_evidence = ""
        for idx, link in enumerate(live_links, 1):
            formatted_evidence += f"""
Evidence {idx}:
Title: {link['title']}
Snippet: {link['snippet']}
URL: {link['link']}
"""

        # -----------------------------------------
        # STEP 3: Forensic Analysis
        # -----------------------------------------
        if brief_mode:
            report_instruction = "Generate ONE brief_summary: 2–3 sentences in English capturing key findings."
            report_schema = '"brief_summary": "Short English summary"'
        else:
            report_instruction = f"Generate TWO reports: report_original in {extraction_data['detected_lang']}, report_english in English."
            report_schema = '"report_original": "Full report", "report_english": "Full report in English"'

        analysis_prompt = f"""
You are a professional misinformation forensic analyst.

Primary Content:
{input_parts[0]}

Verified News Evidence:
{formatted_evidence}

Tasks:
1. Extract factual claims.
2. Compare against evidence.
3. Identify misinformation.
4. Evaluate AI-generation likelihood.
5. Determine sentiment tone.
{report_instruction}

Return ONLY JSON:
{{
  "trust_score": Integer,
  "bias_level": Integer,
  "bias_label": "Left | Center | Right | Neutral",
  "sentiment": "Positive | Neutral | Negative | Alarmist",
  "source_count": {len(live_links)},
  "is_ai_generated": Boolean,
  "ai_confidence": Integer,
  {report_schema}
}}
"""

        analysis_resp = client.models.generate_content(
            model=MODEL_ID,
            contents=[analysis_prompt]
        )

        match2 = re.search(r"\{.*\}", analysis_resp.text, re.DOTALL)
        if not match2:
            return {"error": "Analysis failed"}

        final_data = json.loads(match2.group())

        response = {
            "metrics": {
                "trust_score": final_data["trust_score"],
                "bias_level": final_data["bias_level"],
                "bias_label": final_data["bias_label"],
                "sentiment": final_data["sentiment"],
                "source_count": final_data["source_count"],
                "is_ai_generated": final_data["is_ai_generated"],
                "ai_confidence": final_data["ai_confidence"]
            },
            "links": live_links,
            "detected_lang": extraction_data["detected_lang"]
        }

        if brief_mode:
            response["brief_summary"] = final_data.get("brief_summary", "")
        else:
            response["report_original"] = final_data.get("report_original", "")
            response["report_english"] = final_data.get("report_english", "")

        set_cached_result(cache_key, response)
        return response

    except Exception as e:
        return {"error": str(e), "status": "analysis_failed"}