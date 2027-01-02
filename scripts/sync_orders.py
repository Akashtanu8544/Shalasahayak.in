#!/usr/bin/env python3
"""
ShalaSahayak.in — Multi-Portal Rajasthan Education Orders Sync & Telegram Broadcaster

Aggregates official circulars/orders from 6 Rajasthan Education portals into:
  public/data/orders.json

Portals:
  1. rajshaladarpan  (rajshaladarpan.rajasthan.gov.in/)   — शाला दर्पण
  2. educationsector (educationsector.rajasthan.gov.in)   — शिक्षा क्षेत्र पोर्टल
  3. schemes         (schemes.rajasthan.gov.in)           — विभागीय योजनाएं
  4. paymanager      (paymanager.rajasthan.gov.in)        — पेमैनेजर / वेतन आदेश
  5. education       (education.rajasthan.gov.in)         — शिक्षा विभाग (माध्यमिक / प्रारंभिक आदेश)
  6. rajpsp          (rajpsp.rajasthan.gov.in)            — प्राइवेट स्कूल पोर्टल (PSP)

Features:
  - Single PORTALS configuration list with per-portal adapters & fallback URLs.
  - Strict error isolation so one slow/failing portal never blanks out others.
  - Supports direct links, PDF/DOCX attachments, and AJAX/ID-resolved endpoints
    (such as POST /go/order resolvers).
  - Canonical URL & SHA-256 content-hash deduplication with safe merge against
    existing public/data/orders.json (empty scrapes never wipe cached live data).
  - Telegram channel broadcaster using TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID:
      * Skips broadcasting on the initial baseline run.
      * Formats HTML parse_mode messages with escaped headlines.
      * Attaches valid Aadesh PDFs (<= 50 MB) via sendDocument (1,024-char caption
        cap, falling back to sendMessage up to 4,096 chars or PDF + follow-up).
      * Paces sends ~1.2s apart and honors HTTP 429 retry_after.

Usage:
  python scripts/sync_orders.py
  python scripts/sync_orders.py --dry-run
  python scripts/sync_orders.py --baseline --skip-telegram
  python scripts/sync_orders.py --only rajshaladarpan
  python scripts/sync_orders.py --self-test
"""

from __future__ import annotations

import argparse
import hashlib
import html
import io
import json
import logging
import os
import re
import ssl
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Sequence, Set, Tuple

# Optional third-party libraries (used in GitHub Actions); stdlib fallback keeps
# --self-test and basic parsing runnable in minimal environments.
try:
    import requests  # type: ignore
    from requests.adapters import HTTPAdapter  # type: ignore
    from urllib3.util.retry import Retry  # type: ignore
    HAS_REQUESTS = True
except ImportError:  # pragma: no cover
    requests = None  # type: ignore
    HAS_REQUESTS = False

try:
    from bs4 import BeautifulSoup  # type: ignore
    HAS_BS4 = True
except ImportError:  # pragma: no cover
    BeautifulSoup = None  # type: ignore
    HAS_BS4 = False

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
SITE_ORDERS_URL = "https://shalasahayak.in/orders"
TELEGRAM_API_BASE = "https://api.telegram.org"
TELEGRAM_CAPTION_LIMIT = 1024
TELEGRAM_MESSAGE_LIMIT = 4096
TELEGRAM_MAX_PDF_BYTES = 50 * 1024 * 1024  # 50 MB Bot API upload cap
TELEGRAM_PACE_SECONDS = 1.2
MAX_ORDERS_PER_PORTAL = 150
MAX_COMBINED_ORDERS = 500
DEFAULT_TIMEOUT = 20
PDF_DOWNLOAD_TIMEOUT = 35
MAX_NEW_BROADCAST_PER_RUN = 25

DEFAULT_OUTPUT_PATH = Path("public/data/orders.json")

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/124.0.0.0 Safari/537.36 ShalaSahayakOrdersSync/1.0 (+https://shalasahayak.in/orders)"
)

TRACKING_QUERY_PARAMS = {
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "fbclid",
    "gclid",
    "mc_cid",
    "mc_eid",
    "_ga",
}

ORDER_KEYWORDS_RE = re.compile(
    r"(order|circular|notice|notification|guideline|letter|pdf|doc|docx|news|update|"
    r"bulletin|press|result|exam|transfer|promotion|salary|da\b|arrear|macp|acp|"
    r"shivira|panchang|rte|mdm|poshan|scholarship|lado|tender|vacancy|press|"
    r"आदेश|परिपत्र|विज्ञप्ति|सूचना|दिशा|निर्देश|पत्र|नियम|शिविरा|पंचांग|वेतन|अधिसूचना|योजना|छात्रवृत्ति)",
    re.IGNORECASE,
)

NOISE_TITLES_RE = re.compile(
    r"^(home|login|log in|sign in|logout|contact|contact us|about|about us|sitemap|"
    r"accessibility|feedback|skip to main|read more|view more|click here|download|"
    r"more|close|back|next|previous|print|faq|help|privacy policy|terms|copyright|"
    r"disclaimer|english|hindi|हिंदी|मुख्य पृष्ठ|लॉगिन|संपर्क|और पढ़ें|देखें)$",
    re.IGNORECASE,
)

DATE_PATTERNS = [
    re.compile(r"\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b"),  # YYYY-MM-DD
    re.compile(r"\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b"),  # DD-MM-YYYY / DD/MM/YYYY
    re.compile(
        r"\b(\d{1,2})\s+"
        r"(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s,]+(\d{4})\b",
        re.IGNORECASE,
    ),
]

MONTH_MAP = {
    "jan": 1,
    "feb": 2,
    "mar": 3,
    "apr": 4,
    "may": 5,
    "jun": 6,
    "jul": 7,
    "aug": 8,
    "sep": 9,
    "oct": 10,
    "nov": 11,
    "dec": 12,
}

DOC_EXT_RE = re.compile(r"\.(pdf|docx?|xlsx?|zip)(?:[?#].*)?$", re.IGNORECASE)
ONCLICK_ID_RE = re.compile(
    r"(?:openOrder|viewOrder|downloadOrder|getOrder|showCircular|OpenPopup|window\.open)"
    r"\s*\(\s*['\"]?([A-Za-z0-9_./:?=&%-]+)['\"]?",
    re.IGNORECASE,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%dT%H:%M:%SZ",
)
logger = logging.getLogger("shalasahayak.sync_orders")


# ---------------------------------------------------------------------------
# Portal Configuration
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class PortalConfig:
    id: str
    name_hi: str
    name_en: str
    base_url: str
    fallback_urls: Tuple[str, ...]
    adapter: str
    description_hi: str
    description_en: str
    selectors: Tuple[str, ...] = ("a[href]",)
    json_endpoints: Tuple[str, ...] = ()
    resolver_url: Optional[str] = None
    resolver_method: str = "POST"
    resolver_id_field: str = "id"
    verify_ssl: bool = True
    timeout: int = DEFAULT_TIMEOUT


PORTALS: Tuple[PortalConfig, ...] = (
    PortalConfig(
        id="rajshaladarpan",
        name_hi="शाला दर्पण",
        name_en="ShalaDarpan",
        base_url="https://rajshaladarpan.rajasthan.gov.in/",
        fallback_urls=(
            "https://rajshaladarpan.rajasthan.gov.in/SD4/Home/Public2/Default.aspx",
            "https://rajshaladarpan.rajasthan.gov.in/SD3/Home/Public2/Default.aspx",
            "https://rajshaladarpan.rajasthan.gov.in/SD1/Home/Public2/Default.aspx",
            "https://rajshaladarpan.rajasthan.gov.in/SD2/Home/Public2/Default.aspx",
        ),
        adapter="aspnet_portal",
        description_hi="राजस्थान राजकीय विद्यालयों के आदेश, परिपत्र, शिविरा व स्टाफ सूचनाएँ",
        description_en="Rajasthan government school circulars, notices, Shivira & staff updates",
        selectors=(
            "marquee a[href]",
            ".news a[href]",
            "#news a[href]",
            "table a[href]",
            "a[href*='.pdf' i]",
            "a[href*='.doc' i]",
            "a[href*='Circular' i]",
            "a[href*='Order' i]",
            "a[data-order-id]",
            "a[onclick]",
        ),
        resolver_url="https://rajshaladarpan.rajasthan.gov.in/go/order",
    ),
    PortalConfig(
        id="educationsector",
        name_hi="शिक्षा क्षेत्र पोर्टल",
        name_en="Education Sector Portal",
        base_url="https://educationsector.rajasthan.gov.in/",
        fallback_urls=(
            "https://educationsector.rajasthan.gov.in/home",
            "https://educationsector.rajasthan.gov.in/content/raj/education/educationsector/en/home.html",
            "https://educationsector.rajasthan.gov.in/content/raj/education/educationsector/hi/home.html",
        ),
        adapter="aem_portal",
        description_hi="माध्यमिक व प्रारंभिक शिक्षा निदेशालय से जुड़े विभागीय आदेश व परिपत्र",
        description_en="Departmental orders & circulars across Rajasthan Education Sector",
        selectors=(
            ".whatsnew a[href]",
            ".circular a[href]",
            ".news-list a[href]",
            ".table a[href]",
            "table tr td a[href]",
            "a[href*='.pdf' i]",
            "a[href*='.doc' i]",
            "a[href*='circular' i]",
            "a[href*='order' i]",
            "a[data-id]",
        ),
        resolver_url="https://educationsector.rajasthan.gov.in/go/order",
    ),
    PortalConfig(
        id="schemes",
        name_hi="विभागीय योजनाएं",
        name_en="Departmental Schemes",
        base_url="https://schemes.rajasthan.gov.in/",
        fallback_urls=(
            "https://schemes.rajasthan.gov.in/scheme-portal/",
            "https://schemes.rajasthan.gov.in/schemes",
        ),
        adapter="spa_json_portal",
        description_hi="छात्रवृत्ति, लाडो प्रोत्साहन, बाल गोपाल, ट्रांसपोर्ट वाउचर व विभागीय योजना आदेश",
        description_en="Student scholarships, Lado, transport voucher & departmental scheme orders",
        selectors=(
            "a[href*='.pdf' i]",
            "a[href*='.doc' i]",
            "a[href*='order' i]",
            "a[href*='circular' i]",
            "a[href*='guideline' i]",
            "table a[href]",
        ),
        # Angular SPA candidate JSON API endpoints (tuned as portal APIs evolve)
        json_endpoints=(
            "https://schemes.rajasthan.gov.in/api/schemes/notifications",
            "https://schemes.rajasthan.gov.in/api/v1/circulars",
            "https://schemes.rajasthan.gov.in/api/public/orders",
            "https://schemes.rajasthan.gov.in/assets/data/orders.json",
        ),
        resolver_url="https://schemes.rajasthan.gov.in/go/order",
    ),
    PortalConfig(
        id="paymanager",
        name_hi="पेमैनेजर / वेतन आदेश",
        name_en="PayManager / Salary Orders",
        base_url="https://paymanager.rajasthan.gov.in/",
        fallback_urls=(
            "https://paymanager.rajasthan.gov.in/PayManager/Default.aspx",
            "https://paymanager.rajasthan.gov.in/Paymanager/Default.aspx",
            "https://ifms.rajasthan.gov.in/",
        ),
        adapter="aspnet_portal",
        description_hi="वेतन, DA, बकाया (Arrear), DDO बिल पासिंग एवं IFMS/PayManager आदेश",
        description_en="Salary, DA, arrear, DDO bill processing & PayManager/IFMS orders",
        selectors=(
            "marquee a[href]",
            ".news a[href]",
            ".notice a[href]",
            "#GridView1 a[href]",
            "table a[href]",
            "a[href*='.pdf' i]",
            "a[href*='.doc' i]",
            "a[href*='Circular' i]",
            "a[href*='Order' i]",
            "a[onclick]",
        ),
        resolver_url="https://paymanager.rajasthan.gov.in/go/order",
    ),
    PortalConfig(
        id="education",
        name_hi="शिक्षा विभाग (माध्यमिक / प्रारंभिक आदेश)",
        name_en="Education Dept. (Secondary / Elementary Orders)",
        base_url="https://education.rajasthan.gov.in/",
        fallback_urls=(
            "https://education.rajasthan.gov.in/secondary",
            "https://education.rajasthan.gov.in/elementary",
            "https://education.rajasthan.gov.in/content/raj/education/en/home.html",
            "https://education.rajasthan.gov.in/content/raj/education/hi/home.html",
            "https://education.rajasthan.gov.in/content/raj/education/en/school-edu/secondary-education.html",
        ),
        adapter="aem_portal",
        description_hi="बीकानेर निदेशालय माध्यमिक एवं प्रारंभिक शिक्षा के मुख्य आदेश व परिपत्र",
        description_en="Bikaner Directorate Secondary & Elementary Education official orders",
        selectors=(
            ".table a[href]",
            "table tr td a[href]",
            ".latest-news a[href]",
            ".marquee a[href]",
            ".circular-list a[href]",
            "a[href*='.pdf' i]",
            "a[href*='.doc' i]",
            "a[href*='order' i]",
            "a[href*='circular' i]",
            "a[data-order-id]",
        ),
        resolver_url="https://education.rajasthan.gov.in/go/order",
    ),
    PortalConfig(
        id="rajpsp",
        name_hi="प्राइवेट स्कूल पोर्टल (PSP)",
        name_en="Private School Portal (PSP)",
        base_url="https://rajpsp.rajasthan.gov.in/",
        fallback_urls=(
            "https://rajpsp.rajasthan.gov.in/PSP/Home/Home.aspx",
            "https://rajpsp.rajasthan.gov.in/PSP/Home/Circular.aspx",
            "https://rajpsp.rajasthan.gov.in/PSP/Home/Order.aspx",
        ),
        adapter="aspnet_portal",
        description_hi="निजी विद्यालय मान्यता, RTE प्रवेश, पुनर्भरण व PSP पोर्टल के आदेश",
        description_en="Private school recognition, RTE admissions, reimbursement & PSP orders",
        selectors=(
            "marquee a[href]",
            "#news a[href]",
            ".news-ticker a[href]",
            "table a[href]",
            "a[href*='.pdf' i]",
            "a[href*='.doc' i]",
            "a[href*='Circular' i]",
            "a[href*='RTE' i]",
            "a[href*='Order' i]",
            "a[onclick]",
        ),
        resolver_url="https://rajpsp.rajasthan.gov.in/go/order",
    ),
)


# ---------------------------------------------------------------------------
# URL, Hash, Date & File Helpers
# ---------------------------------------------------------------------------
def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").replace("\u00a0", " ")).strip()


def is_safe_http_url(url: str) -> bool:
    try:
        parsed = urllib.parse.urlparse(url)
        return parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except Exception:
        return False


def canonicalize_url(raw_url: str, base_url: str = "") -> str:
    """Resolve relative URLs and strip tracking params for deterministic dedup."""
    if not raw_url:
        return ""
    candidate = raw_url.strip()
    if candidate.startswith(("javascript:", "mailto:", "tel:", "data:", "#")):
        return ""
    joined = urllib.parse.urljoin(base_url, candidate) if base_url else candidate
    try:
        parsed = urllib.parse.urlparse(joined)
    except Exception:
        return ""
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        return ""

    query_pairs = urllib.parse.parse_qsl(parsed.query, keep_blank_values=False)
    filtered = sorted(
        (k, v) for k, v in query_pairs if k.lower() not in TRACKING_QUERY_PARAMS
    )
    clean_path = re.sub(r"/{2,}", "/", parsed.path or "/")
    if len(clean_path) > 1:
        clean_path = clean_path.rstrip("/")

    return urllib.parse.urlunparse(
        (
            parsed.scheme.lower(),
            parsed.netloc.lower(),
            clean_path,
            "",
            urllib.parse.urlencode(filtered),
            "",
        )
    )


def detect_file_type(url: str, title: str = "") -> str:
    match = DOC_EXT_RE.search(url or "")
    if match:
        ext = match.group(1).lower()
        if ext in ("doc", "docx"):
            return "docx"
        if ext in ("xls", "xlsx"):
            return "xlsx"
        if ext == "pdf":
            return "pdf"
        return ext
    combined = f"{url} {title}".lower()
    if ".pdf" in combined or " pdf" in combined or "(pdf)" in combined:
        return "pdf"
    if ".docx" in combined or ".doc" in combined or "word" in combined:
        return "docx"
    return "link"


def extract_date_iso(text: str) -> Optional[str]:
    """Extract YYYY-MM-DD from common Indian government notice date strings."""
    if not text:
        return None
    for idx, pat in enumerate(DATE_PATTERNS):
        m = pat.search(text)
        if not m:
            continue
        try:
            if idx == 0:
                year, month, day = int(m.group(1)), int(m.group(2)), int(m.group(3))
            elif idx == 1:
                day, month, year = int(m.group(1)), int(m.group(2)), int(m.group(3))
            else:
                day = int(m.group(1))
                month = MONTH_MAP.get(m.group(2)[:3].lower(), 0)
                year = int(m.group(3))
            if 2015 <= year <= 2035 and 1 <= month <= 12 and 1 <= day <= 31:
                return f"{year:04d}-{month:02d}-{day:02d}"
        except ValueError:
            continue
    return None


def compute_content_hash(portal_id: str, title: str, canonical_url: str, date_iso: Optional[str]) -> str:
    norm_title = normalize_whitespace(title).lower()
    norm_title = re.sub(r"[^\w\u0900-\u097f]+", " ", norm_title).strip()
    key = f"{portal_id}|{canonical_url}|{norm_title}" if canonical_url else f"{portal_id}|{norm_title}|{date_iso or ''}"
    return hashlib.sha256(key.encode("utf-8")).hexdigest()[:24]


def compute_order_id(portal_id: str, content_hash: str) -> str:
    return f"{portal_id}-{content_hash[:12]}"


def is_meaningful_order_title(title: str, file_type: str) -> bool:
    clean = normalize_whitespace(title)
    if len(clean) < 10:
        return False
    if len(clean) > 420:
        return False
    if NOISE_TITLES_RE.match(clean):
        return False
    if file_type in ("pdf", "docx", "xlsx"):
        return True
    return bool(ORDER_KEYWORDS_RE.search(clean)) or len(clean) >= 22


def build_order_record(
    portal: PortalConfig,
    title: str,
    url: str,
    source_page: str,
    date_iso: Optional[str] = None,
    order_no: Optional[str] = None,
    pdf_url: Optional[str] = None,
    resolved_via: str = "direct",
    detected_at: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    clean_title = normalize_whitespace(title)
    canon_url = canonicalize_url(url, source_page or portal.base_url)
    if not canon_url:
        return None
    file_type = detect_file_type(canon_url, clean_title)
    if not is_meaningful_order_title(clean_title, file_type):
        return None

    clean_pdf_url = canonicalize_url(pdf_url, source_page or portal.base_url) if pdf_url else (
        canon_url if file_type == "pdf" else None
    )
    resolved_date = date_iso or extract_date_iso(clean_title)
    content_hash = compute_content_hash(portal.id, clean_title, canon_url, resolved_date)
    now_iso = detected_at or utc_now_iso()

    record: Dict[str, Any] = {
        "id": compute_order_id(portal.id, content_hash),
        "portal_id": portal.id,
        "portal_name_hi": portal.name_hi,
        "portal_name_en": portal.name_en,
        "title": clean_title,
        "url": canon_url,
        "canonical_url": canon_url,
        "pdf_url": clean_pdf_url,
        "file_type": file_type,
        "date": resolved_date,
        "order_no": normalize_whitespace(order_no) if order_no else None,
        "source_page": source_page or portal.base_url,
        "resolved_via": resolved_via,
        "content_hash": content_hash,
        "detected_at": now_iso,
    }
    return record


# ---------------------------------------------------------------------------
# HTTP Client (requests with retries, or stdlib urllib fallback)
# ---------------------------------------------------------------------------
class HttpClient:
    def __init__(self, allow_insecure_ssl: bool = False):
        self.allow_insecure_ssl = allow_insecure_ssl
        self.session: Any = None
        if HAS_REQUESTS:
            sess = requests.Session()
            retry = Retry(
                total=2,
                backoff_factor=0.8,
                status_forcelist=(429, 500, 502, 503, 504),
                allowed_methods=("GET", "HEAD", "POST"),
            )
            adapter = HTTPAdapter(max_retries=retry)
            sess.mount("https://", adapter)
            sess.mount("http://", adapter)
            sess.headers.update(
                {
                    "User-Agent": USER_AGENT,
                    "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
                    "Accept-Language": "hi-IN,hi;q=0.9,en-IN;q=0.8,en;q=0.7",
                }
            )
            self.session = sess

    def get_text(self, url: str, timeout: int = DEFAULT_TIMEOUT, verify_ssl: bool = True) -> Tuple[int, str, str]:
        verify = False if (self.allow_insecure_ssl or not verify_ssl) else True
        if HAS_REQUESTS and self.session is not None:
            resp = self.session.get(url, timeout=timeout, verify=verify, allow_redirects=True)
            resp.encoding = resp.apparent_encoding or resp.encoding or "utf-8"
            return resp.status_code, str(resp.url), resp.text

        ctx = None
        if not verify:
            ctx = ssl._create_unverified_context()
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
                "Accept-Language": "hi-IN,hi;q=0.9,en-IN;q=0.8,en;q=0.7",
            },
        )
        with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
            raw = resp.read()
            charset = resp.headers.get_content_charset() or "utf-8"
            text = raw.decode(charset, errors="replace")
            return resp.status, resp.geturl(), text

    def resolve_id_endpoint(
        self,
        resolver_url: str,
        order_id: str,
        method: str = "POST",
        id_field: str = "id",
        timeout: int = 10,
        verify_ssl: bool = True,
    ) -> Optional[str]:
        """Resolve an AJAX/ID-based order endpoint (e.g. POST /go/order) to a direct URL."""
        if not resolver_url or not order_id or not is_safe_http_url(resolver_url):
            return None
        verify = False if (self.allow_insecure_ssl or not verify_ssl) else True
        try:
            if HAS_REQUESTS and self.session is not None:
                if method.upper() == "POST":
                    resp = self.session.post(
                        resolver_url,
                        json={id_field: order_id},
                        timeout=timeout,
                        verify=verify,
                        allow_redirects=False,
                    )
                else:
                    resp = self.session.get(
                        resolver_url,
                        params={id_field: order_id},
                        timeout=timeout,
                        verify=verify,
                        allow_redirects=False,
                    )
                if resp.status_code in (301, 302, 303, 307, 308):
                    loc = resp.headers.get("Location")
                    return canonicalize_url(loc, resolver_url) if loc else None
                ct = (resp.headers.get("Content-Type") or "").lower()
                if "application/json" in ct:
                    data = resp.json()
                    if isinstance(data, dict):
                        for key in ("url", "pdf_url", "redirect_url", "file_url", "href", "link"):
                            val = data.get(key)
                            if isinstance(val, str) and val.strip():
                                return canonicalize_url(val, resolver_url)
                if "application/pdf" in ct:
                    return canonicalize_url(str(resp.url), resolver_url)
                return None

            # Stdlib fallback
            ctx = ssl._create_unverified_context() if not verify else None
            payload = json.dumps({id_field: order_id}).encode("utf-8")
            req = urllib.request.Request(
                resolver_url,
                data=payload if method.upper() == "POST" else None,
                method=method.upper(),
                headers={"User-Agent": USER_AGENT, "Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
                ct = (resp.headers.get("Content-Type") or "").lower()
                if "application/json" in ct:
                    data = json.loads(resp.read().decode("utf-8", errors="replace"))
                    for key in ("url", "pdf_url", "redirect_url", "file_url", "href", "link"):
                        val = data.get(key) if isinstance(data, dict) else None
                        if isinstance(val, str) and val.strip():
                            return canonicalize_url(val, resolver_url)
        except Exception as exc:
            logger.debug("Resolver lookup failed for %s (%s): %s", resolver_url, order_id, exc)
        return None

    def download_pdf_bytes(
        self,
        url: str,
        max_bytes: int = TELEGRAM_MAX_PDF_BYTES,
        timeout: int = PDF_DOWNLOAD_TIMEOUT,
        verify_ssl: bool = True,
    ) -> Optional[Tuple[bytes, str]]:
        """Download a PDF safely while enforcing content verification and the 50 MB Telegram cap."""
        if not is_safe_http_url(url):
            return None
        verify = False if (self.allow_insecure_ssl or not verify_ssl) else True
        try:
            parsed = urllib.parse.urlparse(url)
            filename = os.path.basename(parsed.path) or "aadesh.pdf"
            if not filename.lower().endswith(".pdf"):
                filename = f"{re.sub(r'[^A-Za-z0-9_-]+', '_', filename)[:48] or 'aadesh'}.pdf"

            if HAS_REQUESTS and self.session is not None:
                with self.session.get(url, stream=True, timeout=timeout, verify=verify, allow_redirects=True) as resp:
                    if resp.status_code != 200:
                        return None
                    cl_header = resp.headers.get("Content-Length")
                    if cl_header and cl_header.isdigit() and int(cl_header) > max_bytes:
                        logger.info("Skipping PDF over 50 MB cap (%s bytes): %s", cl_header, url)
                        return None
                    buf = io.BytesIO()
                    total = 0
                    for chunk in resp.iter_content(chunk_size=65536):
                        if not chunk:
                            continue
                        total += len(chunk)
                        if total > max_bytes:
                            logger.info("Aborting PDF download exceeding 50 MB cap: %s", url)
                            return None
                        buf.write(chunk)
                    data = buf.getvalue()
                    ct = (resp.headers.get("Content-Type") or "").lower()
                    if len(data) < 5 or (not data.startswith(b"%PDF") and "application/pdf" not in ct):
                        return None
                    if not data.startswith(b"%PDF"):
                        return None
                    return data, filename

            ctx = ssl._create_unverified_context() if not verify else None
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
                if resp.status != 200:
                    return None
                data = resp.read(max_bytes + 1)
                if len(data) > max_bytes or not data.startswith(b"%PDF"):
                    return None
                return data, filename
        except Exception as exc:
            logger.debug("PDF download skipped for %s: %s", url, exc)
            return None


# ---------------------------------------------------------------------------
# Minimal Stdlib Anchor Parser Fallback (when bs4 is absent)
# ---------------------------------------------------------------------------
class _SimpleAnchorParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.anchors: List[Dict[str, str]] = []
        self._current: Optional[Dict[str, str]] = None
        self._text_parts: List[str] = []
        self._row_depth = 0
        self._row_text_parts: List[str] = []
        self._row_anchors: List[Dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        low = tag.lower()
        if low in ("tr", "li"):
            if self._row_depth == 0:
                self._row_text_parts = []
                self._row_anchors = []
            self._row_depth += 1
        elif low == "a":
            attr_map = {k.lower(): (v or "") for k, v in attrs}
            self._current = attr_map
            self._text_parts = []

    def handle_data(self, data: str) -> None:
        if self._row_depth > 0:
            self._row_text_parts.append(data)
        if self._current is not None:
            self._text_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        low = tag.lower()
        if low == "a" and self._current is not None:
            self._current["text"] = normalize_whitespace(" ".join(self._text_parts))
            self._current["context"] = self._current["text"]
            self.anchors.append(self._current)
            if self._row_depth > 0:
                self._row_anchors.append(self._current)
            self._current = None
            self._text_parts = []
        elif low in ("tr", "li") and self._row_depth > 0:
            self._row_depth -= 1
            if self._row_depth == 0:
                row_ctx = normalize_whitespace(" ".join(self._row_text_parts))
                for anchor in self._row_anchors:
                    if row_ctx:
                        anchor["context"] = row_ctx
                self._row_text_parts = []
                self._row_anchors = []


def extract_anchors_from_html(html_text: str, selectors: Sequence[str]) -> List[Dict[str, str]]:
    """Return candidate anchors with href, text, onclick, data-order-id/data-id, and context."""
    items: List[Dict[str, str]] = []
    seen_keys: Set[Tuple[str, str]] = set()

    if HAS_BS4 and BeautifulSoup is not None:
        parser = "lxml"
        try:
            soup = BeautifulSoup(html_text, parser)
        except Exception:
            soup = BeautifulSoup(html_text, "html.parser")

        matched_tags = []
        for sel in selectors:
            try:
                matched_tags.extend(soup.select(sel))
            except Exception:
                continue
        if not matched_tags:
            matched_tags = soup.select("a[href]")

        for tag in matched_tags:
            href = (tag.get("href") or "").strip()
            onclick = (tag.get("onclick") or "").strip()
            data_id = (tag.get("data-order-id") or tag.get("data-id") or tag.get("data-circular-id") or "").strip()
            text = normalize_whitespace(tag.get_text(" ", strip=True))
            if not text:
                text = normalize_whitespace(tag.get("title") or tag.get("aria-label") or "")
            context_text = ""
            parent_row = tag.find_parent(["tr", "li", "article"])
            if parent_row is not None:
                context_text = normalize_whitespace(parent_row.get_text(" ", strip=True))
            dedup_key = (href or data_id or onclick, text[:120])
            if dedup_key in seen_keys:
                continue
            seen_keys.add(dedup_key)
            items.append(
                {
                    "href": href,
                    "onclick": onclick,
                    "data_id": data_id,
                    "text": text,
                    "context": context_text,
                }
            )
        return items

    parser_obj = _SimpleAnchorParser()
    parser_obj.feed(html_text)
    for a in parser_obj.anchors:
        href = a.get("href", "").strip()
        onclick = a.get("onclick", "").strip()
        data_id = (a.get("data-order-id") or a.get("data-id") or a.get("data-circular-id") or "").strip()
        text = a.get("text") or a.get("title") or a.get("aria-label") or ""
        context = a.get("context") or text
        dedup_key = (href or data_id or onclick, text[:120])
        if dedup_key in seen_keys:
            continue
        seen_keys.add(dedup_key)
        items.append(
            {
                "href": href,
                "onclick": onclick,
                "data_id": data_id,
                "text": text,
                "context": context,
            }
        )
    return items


# ---------------------------------------------------------------------------
# Per-Portal Adapters
# ---------------------------------------------------------------------------
def _parse_html_items(
    portal: PortalConfig,
    html_text: str,
    final_url: str,
    client: HttpClient,
    resolve_limit: int = 8,
) -> List[Dict[str, Any]]:
    anchors = extract_anchors_from_html(html_text, portal.selectors)
    orders: List[Dict[str, Any]] = []
    seen_hashes: Set[str] = set()
    resolved_count = 0

    for a in anchors:
        href = a.get("href", "")
        onclick = a.get("onclick", "")
        data_id = a.get("data_id", "")
        text = a.get("text", "")
        context = a.get("context", "") or text
        resolved_via = "direct"

        target_url = canonicalize_url(href, final_url)

        # Handle onclick / data-id resolved order endpoints (e.g. POST /go/order)
        if not target_url and (data_id or onclick) and portal.resolver_url and resolved_count < resolve_limit:
            order_id = data_id
            if not order_id and onclick:
                m = ONCLICK_ID_RE.search(onclick)
                if m:
                    extracted = m.group(1)
                    if extracted.startswith(("http://", "https://", "/")):
                        target_url = canonicalize_url(extracted, final_url)
                        resolved_via = "onclick_url"
                    else:
                        order_id = extracted
            if not target_url and order_id:
                resolved = client.resolve_id_endpoint(
                    portal.resolver_url,
                    order_id,
                    method=portal.resolver_method,
                    id_field=portal.resolver_id_field,
                    verify_ssl=portal.verify_ssl,
                )
                resolved_count += 1
                if resolved:
                    target_url = resolved
                    resolved_via = "ajax_resolver"

        if not target_url:
            continue

        date_iso = extract_date_iso(context) or extract_date_iso(text)
        order_no_match = re.search(
            r"(?:क्रम(?:ांक)?|Order\s*No\.?|No\.?)\s*[:.-]?\s*([A-Za-z0-9/\u0900-\u097f()._-]{4,40})",
            context,
            re.IGNORECASE,
        )
        order_no = order_no_match.group(1) if order_no_match else None

        rec = build_order_record(
            portal=portal,
            title=text,
            url=target_url,
            source_page=final_url,
            date_iso=date_iso,
            order_no=order_no,
            resolved_via=resolved_via,
        )
        if rec and rec["content_hash"] not in seen_hashes:
            seen_hashes.add(rec["content_hash"])
            orders.append(rec)

    return orders


def _parse_json_payload(portal: PortalConfig, raw_json: str, source_url: str) -> List[Dict[str, Any]]:
    """Extract normalized orders from heterogeneous Rajasthan govt JSON feeds."""
    try:
        payload = json.loads(raw_json)
    except Exception:
        return []

    items: List[Any] = []
    if isinstance(payload, list):
        items = payload
    elif isinstance(payload, dict):
        for key in ("data", "items", "orders", "circulars", "notifications", "records", "results", "list"):
            val = payload.get(key)
            if isinstance(val, list):
                items = val
                break

    orders: List[Dict[str, Any]] = []
    seen_hashes: Set[str] = set()
    for row in items:
        if not isinstance(row, dict):
            continue
        title = (
            row.get("title")
            or row.get("subject")
            or row.get("headline")
            or row.get("name")
            or row.get("order_title")
            or row.get("schemeName")
            or ""
        )
        url = (
            row.get("pdf_url")
            or row.get("fileUrl")
            or row.get("documentUrl")
            or row.get("url")
            or row.get("link")
            or row.get("href")
            or ""
        )
        date_raw = str(
            row.get("date")
            or row.get("order_date")
            or row.get("published_at")
            or row.get("issuedDate")
            or ""
        )
        order_no = str(row.get("order_no") or row.get("orderNo") or row.get("circularNo") or "").strip() or None
        if not title or not url:
            continue
        rec = build_order_record(
            portal=portal,
            title=str(title),
            url=str(url),
            source_page=source_url,
            date_iso=extract_date_iso(date_raw) or extract_date_iso(str(title)),
            order_no=order_no,
            resolved_via="json_api",
        )
        if rec and rec["content_hash"] not in seen_hashes:
            seen_hashes.add(rec["content_hash"])
            orders.append(rec)
    return orders


def adapter_aspnet_portal(portal: PortalConfig, client: HttpClient) -> Tuple[List[Dict[str, Any]], str]:
    """Adapter for ASP.NET WebForms portals (rajshaladarpan, paymanager, rajpsp)."""
    last_error = "No reachable URL"
    for url in (portal.base_url, *portal.fallback_urls):
        try:
            status, final_url, body = client.get_text(url, timeout=portal.timeout, verify_ssl=portal.verify_ssl)
            if status >= 400:
                last_error = f"HTTP {status} from {url}"
                continue
            items = _parse_html_items(portal, body, final_url, client)
            if items:
                return items, final_url
            last_error = f"0 matching orders extracted from {final_url}"
        except Exception as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            continue
    raise RuntimeError(last_error)


def adapter_aem_portal(portal: PortalConfig, client: HttpClient) -> Tuple[List[Dict[str, Any]], str]:
    """Adapter for AEM / HTML portals (educationsector, education)."""
    collected: List[Dict[str, Any]] = []
    seen_hashes: Set[str] = set()
    used_urls: List[str] = []
    last_error = "No reachable URL"

    for url in (portal.base_url, *portal.fallback_urls):
        try:
            status, final_url, body = client.get_text(url, timeout=portal.timeout, verify_ssl=portal.verify_ssl)
            if status >= 400:
                last_error = f"HTTP {status} from {url}"
                continue
            parsed = _parse_html_items(portal, body, final_url, client)
            if parsed:
                used_urls.append(final_url)
                for item in parsed:
                    if item["content_hash"] not in seen_hashes:
                        seen_hashes.add(item["content_hash"])
                        collected.append(item)
                # For education.rajasthan.gov.in, keep checking secondary/elementary fallbacks briefly
                if portal.id != "education" and len(collected) >= 15:
                    break
            else:
                last_error = f"0 matching orders extracted from {final_url}"
        except Exception as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            continue

    if collected:
        return collected, used_urls[0]
    raise RuntimeError(last_error)


def adapter_spa_json_portal(portal: PortalConfig, client: HttpClient) -> Tuple[List[Dict[str, Any]], str]:
    """Adapter for Angular/React SPA portals (schemes.rajasthan.gov.in) — tries JSON APIs first."""
    last_error = "No reachable API or HTML order links"

    # 1. Try known JSON API endpoints first
    for api_url in portal.json_endpoints:
        try:
            status, final_url, body = client.get_text(api_url, timeout=min(portal.timeout, 12), verify_ssl=portal.verify_ssl)
            if status == 200 and body.lstrip().startswith(("{", "[")):
                items = _parse_json_payload(portal, body, final_url)
                if items:
                    return items, final_url
        except Exception as exc:
            last_error = f"{type(exc).__name__}: {exc}"

    # 2. Fallback to HTML link extraction (covers SSR/static mirrors)
    for url in (portal.base_url, *portal.fallback_urls):
        try:
            status, final_url, body = client.get_text(url, timeout=portal.timeout, verify_ssl=portal.verify_ssl)
            if status >= 400:
                last_error = f"HTTP {status} from {url}"
                continue
            items = _parse_html_items(portal, body, final_url, client)
            if items:
                return items, final_url
            last_error = f"SPA shell returned HTTP {status} with 0 static order links ({final_url})"
        except Exception as exc:
            last_error = f"{type(exc).__name__}: {exc}"

    raise RuntimeError(last_error)


ADAPTERS: Dict[str, Callable[[PortalConfig, HttpClient], Tuple[List[Dict[str, Any]], str]]] = {
    "aspnet_portal": adapter_aspnet_portal,
    "aem_portal": adapter_aem_portal,
    "spa_json_portal": adapter_spa_json_portal,
}


# ---------------------------------------------------------------------------
# Cache Loading, Deduplication & Safe Merging
# ---------------------------------------------------------------------------
def build_empty_cache() -> Dict[str, Any]:
    portals_map: Dict[str, Any] = {}
    for p in PORTALS:
        portals_map[p.id] = {
            "id": p.id,
            "name_hi": p.name_hi,
            "name_en": p.name_en,
            "description_hi": p.description_hi,
            "description_en": p.description_en,
            "base_url": p.base_url,
            "fallback_urls": list(p.fallback_urls),
            "status": "pending",
            "error": None,
            "source_url_used": None,
            "last_checked_at": None,
            "last_success_at": None,
            "count": 0,
            "orders": [],
        }
    return {
        "schema_version": 1,
        "site_url": SITE_ORDERS_URL,
        "meta": {
            "baseline_initialized": False,
            "last_updated": None,
            "last_sync_status": "pending",
            "source_attribution": "Official Rajasthan Education & Finance Portals (ShalaSahayak.in)",
            "total_orders": 0,
            "portal_count": len(PORTALS),
        },
        "portals": portals_map,
        "orders": [],
    }


def load_existing_cache(output_path: Path) -> Tuple[Dict[str, Any], bool]:
    """Return (cache_dict, existed_on_disk)."""
    if not output_path.exists():
        return build_empty_cache(), False
    try:
        data = json.loads(output_path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError("Root JSON is not an object")
    except Exception as exc:
        logger.warning("Could not parse existing %s (%s); starting safe empty baseline.", output_path, exc)
        return build_empty_cache(), False

    # Guarantee all 6 portals exist in cache structure even if config expands later
    template = build_empty_cache()
    data.setdefault("schema_version", 1)
    data.setdefault("site_url", SITE_ORDERS_URL)
    meta = data.setdefault("meta", {})
    for k, v in template["meta"].items():
        meta.setdefault(k, v)
    portals = data.setdefault("portals", {})
    for p in PORTALS:
        existing_p = portals.get(p.id)
        if not isinstance(existing_p, dict):
            portals[p.id] = template["portals"][p.id]
        else:
            for k, v in template["portals"][p.id].items():
                existing_p.setdefault(k, v)
            existing_p["name_hi"] = p.name_hi
            existing_p["name_en"] = p.name_en
            existing_p["description_hi"] = p.description_hi
            existing_p["description_en"] = p.description_en
            existing_p["base_url"] = p.base_url
            existing_p["fallback_urls"] = list(p.fallback_urls)
            if not isinstance(existing_p.get("orders"), list):
                existing_p["orders"] = []
    return data, True


def dedupe_orders(orders: Sequence[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Deduplicate by canonical URL and content hash, preserving newest order."""
    seen_urls: Set[str] = set()
    seen_hashes: Set[str] = set()
    result: List[Dict[str, Any]] = []
    for item in orders:
        if not isinstance(item, dict):
            continue
        canon = canonicalize_url(str(item.get("canonical_url") or item.get("url") or ""))
        chash = str(item.get("content_hash") or "")
        url_key = f"{item.get('portal_id', '')}|{canon}" if canon else ""
        if url_key and url_key in seen_urls:
            continue
        if chash and chash in seen_hashes:
            continue
        if url_key:
            seen_urls.add(url_key)
        if chash:
            seen_hashes.add(chash)
        result.append(item)
    return result


def sort_orders(orders: Sequence[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return sorted(
        orders,
        key=lambda o: (str(o.get("date") or ""), str(o.get("detected_at") or "")),
        reverse=True,
    )


def sort_orders_oldest_first(orders: Sequence[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Sort orders strictly from oldest date to latest date for chronological Telegram posting."""
    return sorted(
        orders,
        key=lambda o: (str(o.get("date") or "9999-99-99"), str(o.get("detected_at") or ""), str(o.get("id") or "")),
    )


def order_matches_min_year(order: Dict[str, Any], min_year: Optional[int]) -> bool:
    if not min_year:
        return True
    date_str = str(order.get("date") or "")
    if len(date_str) >= 4 and date_str[:4].isdigit():
        return int(date_str[:4]) >= min_year
    return False


def merge_portal_orders(
    existing_orders: Sequence[Dict[str, Any]],
    fetched_orders: Sequence[Dict[str, Any]],
) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """
    Merge fetched orders into existing cache.
    Returns (merged_orders, newly_detected_orders).
    Guards against empty scrapes wiping live cached data.
    """
    existing_clean = dedupe_orders(existing_orders)
    if not fetched_orders:
        return list(existing_clean)[:MAX_ORDERS_PER_PORTAL], []

    known_urls = {
        canonicalize_url(str(o.get("canonical_url") or o.get("url") or ""))
        for o in existing_clean
    }
    known_hashes = {str(o.get("content_hash") or "") for o in existing_clean}

    new_items: List[Dict[str, Any]] = []
    for item in dedupe_orders(fetched_orders):
        canon = canonicalize_url(str(item.get("canonical_url") or item.get("url") or ""))
        chash = str(item.get("content_hash") or "")
        if (canon and canon in known_urls) or (chash and chash in known_hashes):
            continue
        new_items.append(item)
        if canon:
            known_urls.add(canon)
        if chash:
            known_hashes.add(chash)

    merged = sort_orders([*new_items, *existing_clean])[:MAX_ORDERS_PER_PORTAL]
    return merged, new_items


def save_cache_atomic(output_path: Path, data: Dict[str, Any]) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=".orders-", suffix=".json.tmp", dir=str(output_path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
            fh.write("\n")
        os.replace(tmp_name, output_path)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


# ---------------------------------------------------------------------------
# Telegram HTML Formatter & Broadcaster
# ---------------------------------------------------------------------------
def truncate_plain_for_limit(text: str, max_len: int) -> str:
    """Truncate plain text before HTML escaping so entities are never cut mid-tag."""
    clean = normalize_whitespace(text)
    if max_len <= 0:
        return ""
    if len(clean) <= max_len:
        return clean
    if max_len <= 3:
        return clean[:max_len]
    return clean[: max_len - 1].rstrip() + "…"


def format_telegram_html(order: Dict[str, Any], max_total_chars: int = TELEGRAM_MESSAGE_LIMIT) -> Tuple[str, bool]:
    """
    Build an HTML parse_mode message strictly respecting max_total_chars.
    Returns (formatted_html, was_truncated).
    """
    portal_label = html.escape(str(order.get("portal_name_hi") or order.get("portal_name_en") or "राजस्थान शिक्षा विभाग"))
    header = f"<b>{portal_label} — नया आदेश</b>"

    date_str = str(order.get("date") or "").strip()
    order_no = str(order.get("order_no") or "").strip()
    meta_parts: List[str] = []
    if date_str:
        meta_parts.append(f"📅 दिनांक: {html.escape(date_str)}")
    if order_no:
        meta_parts.append(f"📄 क्रमांक: {html.escape(order_no)}")
    meta_block = ("\n".join(meta_parts) + "\n") if meta_parts else ""

    raw_url = str(order.get("url") or "").strip()
    link_block = (
        f'🔗 <a href="{html.escape(raw_url, quote=True)}">आधिकारिक आदेश / दस्तावेज़ देखें</a>\n'
        if is_safe_http_url(raw_url)
        else ""
    )
    footer = f'🌐 सभी आदेश: <a href="{SITE_ORDERS_URL}">{SITE_ORDERS_URL}</a>'

    static_overhead = len(header) + 2 + len(meta_block) + 1 + len(link_block) + len(footer)
    raw_title = normalize_whitespace(str(order.get("title") or ""))
    escaped_full_title = html.escape(raw_title)

    if static_overhead + len(escaped_full_title) <= max_total_chars:
        body = f"{header}\n\n{escaped_full_title}\n\n{meta_block}{link_block}{footer}"
        return body, False

    # Shrink plain title iteratively until escaped output fits strictly inside max_total_chars
    allowed_escaped = max(0, max_total_chars - static_overhead)
    low, high = 0, len(raw_title)
    best = ""
    while low <= high:
        mid = (low + high) // 2
        candidate = html.escape(truncate_plain_for_limit(raw_title, mid))
        if len(candidate) <= allowed_escaped:
            best = candidate
            low = mid + 1
        else:
            high = mid - 1

    body = f"{header}\n\n{best}\n\n{meta_block}{link_block}{footer}"
    return body, True


def normalize_telegram_chat_id(raw: str) -> str:
    """Convert t.me/username links into @username format required by Telegram Bot API."""
    val = (raw or "").strip()
    if not val:
        return ""
    m = re.match(r"^https?://(?:www\.)?t\.me/([A-Za-z0-9_]{4,})/?$", val, re.IGNORECASE)
    if m:
        return f"@{m.group(1)}"
    return val


class TelegramBroadcaster:
    def __init__(self, token: str, chat_id: str, client: HttpClient):
        self.token = token.strip()
        self.chat_id = normalize_telegram_chat_id(chat_id)
        self.client = client
        self._last_sent_at = 0.0

    def _pace(self) -> None:
        elapsed = time.monotonic() - self._last_sent_at
        if self._last_sent_at > 0 and elapsed < TELEGRAM_PACE_SECONDS:
            time.sleep(TELEGRAM_PACE_SECONDS - elapsed)

    def _post_json(self, method: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        url = f"{TELEGRAM_API_BASE}/bot{self.token}/{method}"
        for attempt in range(2):
            self._pace()
            if HAS_REQUESTS:
                resp = requests.post(url, json=payload, timeout=20)
                self._last_sent_at = time.monotonic()
                data = resp.json() if resp.content else {}
                if resp.status_code == 429 and attempt == 0:
                    retry_after = int(data.get("parameters", {}).get("retry_after", 3))
                    logger.warning("Telegram 429 rate limit; sleeping %ss.", retry_after)
                    time.sleep(retry_after + 0.5)
                    continue
                if resp.status_code >= 400 or not data.get("ok"):
                    raise RuntimeError(f"Telegram {method} failed ({resp.status_code}): {data.get('description', resp.text[:160])}")
                return data
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                method="POST",
                headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                self._last_sent_at = time.monotonic()
                return json.loads(resp.read().decode("utf-8", errors="replace"))
        raise RuntimeError(f"Telegram {method} failed after retry")

    def _post_document(self, pdf_bytes: bytes, filename: str, caption_html: str) -> Dict[str, Any]:
        if not HAS_REQUESTS:
            raise RuntimeError("requests package is required for multipart sendDocument uploads")
        url = f"{TELEGRAM_API_BASE}/bot{self.token}/sendDocument"
        for attempt in range(2):
            self._pace()
            resp = requests.post(
                url,
                data={
                    "chat_id": self.chat_id,
                    "caption": caption_html,
                    "parse_mode": "HTML",
                },
                files={"document": (filename, pdf_bytes, "application/pdf")},
                timeout=45,
            )
            self._last_sent_at = time.monotonic()
            data = resp.json() if resp.content else {}
            if resp.status_code == 429 and attempt == 0:
                retry_after = int(data.get("parameters", {}).get("retry_after", 3))
                logger.warning("Telegram 429 on sendDocument; sleeping %ss.", retry_after)
                time.sleep(retry_after + 0.5)
                continue
            if resp.status_code >= 400 or not data.get("ok"):
                raise RuntimeError(f"Telegram sendDocument failed ({resp.status_code}): {data.get('description', resp.text[:160])}")
            return data
        raise RuntimeError("Telegram sendDocument failed after retry")

    def broadcast_order(self, order: Dict[str, Any], verify_ssl: bool = True) -> str:
        """
        Send a single new order to Telegram.
        - Attaches PDF via sendDocument if valid and <= 50 MB (1,024-char caption cap).
        - Sends follow-up sendMessage (up to 4,096 chars) if PDF caption was truncated.
        - Falls back to sendMessage when PDF is unavailable/invalid/oversized.
        """
        pdf_url = str(order.get("pdf_url") or "").strip()
        if pdf_url and HAS_REQUESTS:
            downloaded = self.client.download_pdf_bytes(pdf_url, max_bytes=TELEGRAM_MAX_PDF_BYTES, verify_ssl=verify_ssl)
            if downloaded is not None:
                pdf_bytes, filename = downloaded
                caption_html, was_truncated = format_telegram_html(order, max_total_chars=TELEGRAM_CAPTION_LIMIT)
                try:
                    self._post_document(pdf_bytes, filename, caption_html)
                    if was_truncated:
                        full_html, _ = format_telegram_html(order, max_total_chars=TELEGRAM_MESSAGE_LIMIT)
                        self._post_json(
                            "sendMessage",
                            {
                                "chat_id": self.chat_id,
                                "text": full_html,
                                "parse_mode": "HTML",
                                "disable_web_page_preview": True,
                            },
                        )
                        return "document+followup"
                    return "document"
                except Exception as exc:
                    logger.warning("sendDocument failed for %s (%s); falling back to sendMessage.", order.get("id"), exc)

        msg_html, _ = format_telegram_html(order, max_total_chars=TELEGRAM_MESSAGE_LIMIT)
        self._post_json(
            "sendMessage",
            {
                "chat_id": self.chat_id,
                "text": msg_html,
                "parse_mode": "HTML",
                "disable_web_page_preview": False,
            },
        )
        return "message"


# ---------------------------------------------------------------------------
# Sync Runner
# ---------------------------------------------------------------------------
def run_sync(
    output_path: Path,
    only_portal: Optional[str] = None,
    dry_run: bool = False,
    skip_telegram: bool = False,
    force_baseline: bool = False,
    broadcast_all: bool = False,
    min_year: Optional[int] = None,
) -> int:
    cache, existed = load_existing_cache(output_path)
    was_baseline_initialized = bool(cache.get("meta", {}).get("baseline_initialized"))
    is_baseline_run = force_baseline or (not existed) or (not was_baseline_initialized and not broadcast_all)

    allow_insecure = os.getenv("ALLOW_INSECURE_GOV_SSL", "0") == "1"
    client = HttpClient(allow_insecure_ssl=allow_insecure)
    now_iso = utc_now_iso()

    target_portals = [p for p in PORTALS if not only_portal or p.id == only_portal]
    if only_portal and not target_portals:
        logger.error("Unknown portal id '%s'. Valid options: %s", only_portal, ", ".join(p.id for p in PORTALS))
        return 2

    all_new_orders: List[Tuple[PortalConfig, Dict[str, Any]]] = []
    ok_count = 0
    error_count = 0

    for portal in target_portals:
        p_state = cache["portals"][portal.id]
        p_state["last_checked_at"] = now_iso
        existing_list = p_state.get("orders", [])
        adapter = ADAPTERS[portal.adapter]

        try:
            logger.info("Fetching %s (%s)...", portal.id, portal.base_url)
            fetched, used_url = adapter(portal, client)
            merged, new_items = merge_portal_orders(existing_list, fetched)
            p_state["orders"] = merged
            p_state["count"] = len(merged)
            p_state["status"] = "ok"
            p_state["error"] = None
            p_state["source_url_used"] = used_url
            p_state["last_success_at"] = now_iso
            ok_count += 1
            logger.info(
                "Portal %s OK: fetched=%d, new=%d, cached_total=%d (%s)",
                portal.id,
                len(fetched),
                len(new_items),
                len(merged),
                used_url,
            )
            for item in new_items:
                all_new_orders.append((portal, item))
        except Exception as exc:
            error_count += 1
            p_state["status"] = "cached" if existing_list else "error"
            p_state["error"] = str(exc)[:240]
            p_state["count"] = len(existing_list)
            logger.warning(
                "Portal %s failed (%s); preserving %d cached orders.",
                portal.id,
                p_state["error"],
                len(existing_list),
            )

    # Rebuild combined feed across all 6 portals
    combined_raw: List[Dict[str, Any]] = []
    for portal in PORTALS:
        combined_raw.extend(cache["portals"][portal.id].get("orders", []))
    combined = sort_orders(dedupe_orders(combined_raw))[:MAX_COMBINED_ORDERS]
    cache["orders"] = combined

    cache["meta"]["total_orders"] = len(combined)
    cache["meta"]["portal_count"] = len(PORTALS)
    cache["meta"]["last_updated"] = now_iso
    if ok_count == len(target_portals):
        cache["meta"]["last_sync_status"] = "ok"
    elif ok_count > 0:
        cache["meta"]["last_sync_status"] = "partial"
    else:
        cache["meta"]["last_sync_status"] = "degraded"

    # Flip baseline_initialized only once real orders exist (or explicit --baseline)
    if (len(combined) > 0) or force_baseline:
        cache["meta"]["baseline_initialized"] = True

    if dry_run:
        logger.info(
            "DRY RUN complete: ok=%d error=%d new_orders=%d combined_total=%d baseline=%s",
            ok_count,
            error_count,
            len(all_new_orders),
            len(combined),
            is_baseline_run,
        )
        return 0

    save_cache_atomic(output_path, cache)
    logger.info("Saved %s (%d combined orders across %d portals).", output_path, len(combined), len(PORTALS))

    # Telegram Broadcasting — ALWAYS oldest → latest so channel reads chronologically
    sent_ids_list = list(cache.get("meta", {}).get("telegram_sent_ids") or [])
    sent_ids_set = set(sent_ids_list)
    portal_by_id = {p.id: p for p in PORTALS}

    if broadcast_all:
        effective_min_year = min_year if min_year is not None else 2025
        # Collect unsent orders across target portals matching min_year, deduped by canonical URL
        raw_candidates: List[Dict[str, Any]] = []
        for portal in target_portals:
            for item in cache["portals"][portal.id].get("orders", []):
                if item.get("id") in sent_ids_set or item.get("telegram_sent") is True:
                    continue
                if order_matches_min_year(item, effective_min_year):
                    raw_candidates.append(item)
        ordered_candidates = sort_orders_oldest_first(dedupe_orders(raw_candidates))
        broadcast_queue: List[Tuple[PortalConfig, Dict[str, Any]]] = [
            (portal_by_id[o["portal_id"]], o)
            for o in ordered_candidates
            if o.get("portal_id") in portal_by_id
        ]
        logger.info(
            "Backfill mode (--broadcast-all, min_year=%d): %d unsent orders queued oldest->latest.",
            effective_min_year,
            len(broadcast_queue),
        )
    else:
        ordered_new = sort_orders_oldest_first(
            dedupe_orders([o for _, o in all_new_orders if o.get("id") not in sent_ids_set])
        )
        broadcast_queue = [
            (portal_by_id[o["portal_id"]], o)
            for o in ordered_new
            if o.get("portal_id") in portal_by_id
        ]

    if skip_telegram:
        logger.info("Telegram broadcast skipped (--skip-telegram).")
        return 0
    if is_baseline_run and not broadcast_all:
        logger.info("Initial baseline run — skipping Telegram broadcast for %d orders to prevent flooding.", len(broadcast_queue))
        return 0
    if not broadcast_queue:
        logger.info("No unsent orders to broadcast.")
        return 0

    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if not token or not chat_id:
        logger.warning("TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing; skipping broadcast of %d orders.", len(broadcast_queue))
        return 0

    broadcaster = TelegramBroadcaster(token=token, chat_id=chat_id, client=client)
    cap = len(broadcast_queue) if broadcast_all else MAX_NEW_BROADCAST_PER_RUN
    sent = 0
    for portal, order in broadcast_queue[:cap]:
        try:
            mode = broadcaster.broadcast_order(order, verify_ssl=portal.verify_ssl)
            sent += 1
            oid = order["id"]
            if oid not in sent_ids_set:
                sent_ids_set.add(oid)
                sent_ids_list.append(oid)
            order["telegram_sent"] = True
            logger.info("Broadcast [%s] date=%s order=%s via %s", portal.id, order.get("date"), oid, mode)
        except Exception as exc:
            logger.error("Failed to broadcast order=%s: %s", order.get("id"), exc)

    # Persist updated telegram_sent_ids so reruns never double-post
    if sent > 0:
        cache["meta"]["telegram_sent_ids"] = sent_ids_list[-2000:]
        for p_cfg in PORTALS:
            for item in cache["portals"][p_cfg.id].get("orders", []):
                if item.get("id") in sent_ids_set:
                    item["telegram_sent"] = True
        for item in cache.get("orders", []):
            if item.get("id") in sent_ids_set:
                item["telegram_sent"] = True
        save_cache_atomic(output_path, cache)

    logger.info("Telegram broadcast finished: sent=%d / %d (oldest->latest)", sent, len(broadcast_queue))
    return 0


# ---------------------------------------------------------------------------
# Built-in Self-Test (zero network required)
# ---------------------------------------------------------------------------
def run_self_test() -> int:
    # 1. All 6 portals defined cleanly
    expected_ids = {"rajshaladarpan", "educationsector", "schemes", "paymanager", "education", "rajpsp"}
    actual_ids = {p.id for p in PORTALS}
    assert actual_ids == expected_ids, f"Portal IDs mismatch: {actual_ids}"

    # 2. URL canonicalization strips tracking params & normalizes slashes
    c1 = canonicalize_url("https://Education.Rajasthan.gov.in/orders//a.pdf?utm_source=tg&id=42&utm_medium=web#top")
    c2 = canonicalize_url("https://education.rajasthan.gov.in/orders/a.pdf?id=42")
    assert c1 == c2, f"Canonicalization failed: {c1} != {c2}"

    # 3. Safe merge guards against empty scrapes wiping cached orders
    portal = PORTALS[0]
    sample = build_order_record(
        portal=portal,
        title="DA Arrear Order 60% to 63% <Special & Urgent> 15/12/2026",
        url="https://rajshaladarpan.rajasthan.gov.in/uploads/da_order_63.pdf",
        source_page=portal.base_url,
    )
    assert sample is not None and sample["file_type"] == "pdf" and sample["date"] == "2026-12-15"
    preserved, newly = merge_portal_orders([sample], [])
    assert len(preserved) == 1 and len(newly) == 0, "Empty scrape must preserve existing orders!"

    # 4. Duplicate order is ignored on second merge
    dup = dict(sample)
    dup["url"] = sample["url"] + "?utm_source=dup"
    dup["canonical_url"] = canonicalize_url(dup["url"])
    merged_dup, newly_dup = merge_portal_orders([sample], [dup])
    assert len(merged_dup) == 1 and len(newly_dup) == 0, "Duplicate canonical URL should not be re-added!"

    # 5. Telegram HTML escaping + 1,024 caption cap + 4,096 message cap
    caption, truncated_short = format_telegram_html(sample, max_total_chars=TELEGRAM_CAPTION_LIMIT)
    assert not truncated_short
    assert "<b>शाला दर्पण — नया आदेश</b>" in caption
    assert "&lt;Special &amp; Urgent&gt;" in caption
    assert SITE_ORDERS_URL in caption

    long_sample = dict(sample)
    long_sample["title"] = ("राजस्थान शिक्षा विभाग महत्वपूर्ण आदेश <परीक्षा> & नियम " * 60).strip()
    cap_long, was_trunc = format_telegram_html(long_sample, max_total_chars=TELEGRAM_CAPTION_LIMIT)
    assert was_trunc and len(cap_long) <= TELEGRAM_CAPTION_LIMIT, f"Caption exceeded 1024: {len(cap_long)}"
    msg_long, _ = format_telegram_html(long_sample, max_total_chars=TELEGRAM_MESSAGE_LIMIT)
    assert len(msg_long) <= TELEGRAM_MESSAGE_LIMIT, f"Message exceeded 4096: {len(msg_long)}"

    # 6. HTML parser fallback handles PDF links & dates
    html_snippet = """
    <html><body>
      <table><tr>
        <td>28-12-2026</td>
        <td><a href="/files/shivira_order_2026.pdf">संशोधित शिविरा पंचांग 2026-27 आदेश जारी</a></td>
      </tr><tr>
        <td><a href="/login">Login</a></td>
      </tr></table>
    </body></html>
    """
    dummy_client = HttpClient()
    parsed = _parse_html_items(portal, html_snippet, portal.base_url, dummy_client)
    assert len(parsed) == 1 and parsed[0]["file_type"] == "pdf" and parsed[0]["date"] == "2026-12-28"

    # 7. JSON adapter parses API lists
    json_sample = json.dumps({
        "orders": [
            {
                "title": "Lado Protsahan Yojana Revised Guidelines 2026-27 PDF",
                "pdf_url": "https://schemes.rajasthan.gov.in/docs/lado-2026.pdf",
                "date": "2026-12-20",
                "order_no": "SCH/2026/101",
            }
        ]
    })
    parsed_json = _parse_json_payload(PORTALS[2], json_sample, PORTALS[2].base_url)
    assert len(parsed_json) == 1 and parsed_json[0]["order_no"] == "SCH/2026/101"

    # 8. Telegram chat URL normalization + oldest->latest broadcast sort
    assert normalize_telegram_chat_id("https://t.me/shalasahayakin") == "@shalasahayakin"
    assert normalize_telegram_chat_id("@shalasahayakin") == "@shalasahayakin"
    ordered_test = sort_orders_oldest_first([
        {"id": "new", "date": "2026-12-30"},
        {"id": "old", "date": "2025-03-10"},
        {"id": "mid", "date": "2026-01-15"},
    ])
    assert [x["id"] for x in ordered_test] == ["old", "mid", "new"], "Broadcast sort must be oldest->latest!"
    assert order_matches_min_year({"date": "2025-02-01"}, 2025) is True
    assert order_matches_min_year({"date": "2024-12-31"}, 2025) is False

    print("SELF-TEST PASSED: 6 portals, canonical dedup, empty-scrape guard, HTML escape, caption/msg caps, HTML & JSON adapters, oldest->latest TG sort.")
    return 0


def parse_args(argv: Optional[Sequence[str]] = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Sync official Rajasthan Education orders from 6 portals and broadcast new items to Telegram."
    )
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT_PATH, help="Output JSON cache path (default: public/data/orders.json)")
    parser.add_argument("--only", type=str, default=None, help="Sync only a single portal ID (e.g. rajshaladarpan)")
    parser.add_argument("--dry-run", action="store_true", help="Fetch and merge in memory without writing JSON or sending Telegram messages")
    parser.add_argument("--skip-telegram", action="store_true", help="Write public/data/orders.json without broadcasting to Telegram")
    parser.add_argument("--baseline", action="store_true", help="Force baseline run (saves orders silently without Telegram broadcast)")
    parser.add_argument("--broadcast-all", action="store_true", help="Broadcast all unsent cached orders from oldest to latest (use with --min-year)")
    parser.add_argument("--min-year", type=int, default=None, help="Filter Telegram --broadcast-all to orders on/after this year (e.g. 2025)")
    parser.add_argument("--self-test", action="store_true", help="Run built-in unit checks with zero network calls")
    return parser.parse_args(argv)


def main(argv: Optional[Sequence[str]] = None) -> int:
    args = parse_args(argv)
    if args.self_test:
        return run_self_test()
    return run_sync(
        output_path=args.output,
        only_portal=args.only,
        dry_run=args.dry_run,
        skip_telegram=args.skip_telegram,
        force_baseline=args.baseline,
        broadcast_all=args.broadcast_all,
        min_year=args.min_year,
    )


if __name__ == "__main__":
    sys.exit(main())
