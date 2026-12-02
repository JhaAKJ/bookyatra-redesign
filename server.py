"""Persistent 24x7 local HTTP server and booking API for Book Yatra."""

import csv
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import io
import json
from pathlib import Path
import subprocess
import threading
import time
from urllib.parse import parse_qs, urlparse
import uuid

HOST = "127.0.0.1"
PORT = 8123
ROOT_DIR = Path(__file__).resolve().parent
BOOKINGS_JSON = ROOT_DIR / "bookings.json"
BOOKINGS_CSV = ROOT_DIR / "bookings.csv"
CSV_FIELDS = [
    "id",
    "created_at",
    "status",
    "name",
    "phone",
    "email",
    "destination",
    "checkin",
    "checkout",
    "rooms",
    "guests",
    "notes",
]
VALID_STATUSES = {"New", "Contacted", "Confirmed", "Cancelled"}
LOCK = threading.Lock()


def load_bookings() -> list[dict]:
    if not BOOKINGS_JSON.exists():
        return []
    try:
        data = json.loads(BOOKINGS_JSON.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except (OSError, json.JSONDecodeError):
        return []


def save_bookings(bookings: list[dict]) -> None:
    tmp_json = ROOT_DIR / "bookings.json.tmp"
    tmp_json.write_text(json.dumps(bookings, indent=2, ensure_ascii=False), encoding="utf-8")
    tmp_json.replace(BOOKINGS_JSON)

    tmp_csv = ROOT_DIR / "bookings.csv.tmp"
    with tmp_csv.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=CSV_FIELDS, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(bookings)
    tmp_csv.replace(BOOKINGS_CSV)


NOTIFY_SCRIPT = ROOT_DIR / "notify.ps1"


def notify_desktop(booking: dict) -> None:
    """Trigger a non-blocking Windows notification when a new booking arrives."""
    if not NOTIFY_SCRIPT.exists():
        return
    title = f"New Booking: {booking['destination'] or 'Book Yatra'}"
    body = f"{booking['name']} ({booking['phone']}) - Ref {booking['id']}"
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    try:
        subprocess.Popen(
            [
                "powershell",
                "-NoProfile",
                "-ExecutionPolicy",
                "Bypass",
                "-WindowStyle",
                "Hidden",
                "-File",
                str(NOTIFY_SCRIPT),
                title,
                body,
            ],
            creationflags=flags,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except OSError:
        pass


def create_booking(payload: dict) -> dict:
    booking = {
        "id": f"BY-{datetime.now().strftime('%m%d')}-{uuid.uuid4().hex[:5].upper()}",
        "created_at": datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M:%S"),
        "status": "New",
        "name": str(payload.get("name", "")).strip(),
        "phone": str(payload.get("phone", "")).strip(),
        "email": str(payload.get("email", "")).strip(),
        "destination": str(payload.get("destination", "")).strip(),
        "checkin": str(payload.get("checkin", "")).strip(),
        "checkout": str(payload.get("checkout", "")).strip(),
        "rooms": str(payload.get("rooms", "1")).strip() or "1",
        "guests": str(payload.get("guests", "2")).strip() or "2",
        "notes": str(payload.get("notes", "")).strip(),
    }
    with LOCK:
        bookings = load_bookings()
        bookings.insert(0, booking)
        save_bookings(bookings)
    notify_desktop(booking)
    return booking


class BookYatraHandler(SimpleHTTPRequestHandler):
    """Serve static assets and handle local booking storage endpoints."""

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:
        pass

    def _send_json(self, status: int, body: object) -> None:
        raw = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_body(self) -> bytes:
        length = int(self.headers.get("Content-Length", "0") or "0")
        return self.rfile.read(min(length, 1_000_000))

    def do_GET(self) -> None:
        path = urlparse(self.path).path

        if path in {"/bookings.json", "/bookings.csv"}:
            self.send_error(403, "Use /api/bookings")
            return

        if path == "/api/bookings":
            with LOCK:
                bookings = load_bookings()
            self._send_json(200, {"bookings": bookings})
            return

        if path == "/api/bookings.csv":
            with LOCK:
                bookings = load_bookings()
            buf = io.StringIO()
            writer = csv.DictWriter(buf, fieldnames=CSV_FIELDS, extrasaction="ignore")
            writer.writeheader()
            writer.writerows(bookings)
            raw = buf.getvalue().encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="bookyatra-bookings.csv"')
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
            return

        super().do_GET()

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        raw = self._read_body()
        content_type = self.headers.get("Content-Type", "")

        if path == "/api/bookings":
            try:
                payload = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError):
                self._send_json(400, {"error": "Invalid JSON"})
                return
            if not str(payload.get("name", "")).strip() or not str(payload.get("phone", "")).strip():
                self._send_json(400, {"error": "Name and phone are required"})
                return
            booking = create_booking(payload)
            self._send_json(201, {"ok": True, "id": booking["id"], "booking": booking})
            return

        if path == "/" and "application/x-www-form-urlencoded" in content_type:
            parsed = {k: v[0] for k, v in parse_qs(raw.decode("utf-8")).items()}
            if parsed.get("bot-field"):
                self._send_json(200, {"ok": True})
                return
            booking = create_booking(parsed)
            self._send_json(201, {"ok": True, "id": booking["id"], "booking": booking})
            return

        self.send_error(404, "Not found")

    def do_PATCH(self) -> None:
        path = urlparse(self.path).path
        if not path.startswith("/api/bookings/"):
            self.send_error(404, "Not found")
            return
        booking_id = path.removeprefix("/api/bookings/").strip("/")
        try:
            payload = json.loads(self._read_body().decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(400, {"error": "Invalid JSON"})
            return

        new_status = str(payload.get("status", "")).strip()
        if new_status not in VALID_STATUSES:
            self._send_json(400, {"error": "Invalid status"})
            return

        with LOCK:
            bookings = load_bookings()
            updated = None
            for item in bookings:
                if item.get("id") == booking_id:
                    item["status"] = new_status
                    updated = item
                    break
            if updated is None:
                self._send_json(404, {"error": "Booking not found"})
                return
            save_bookings(bookings)

        self._send_json(200, {"ok": True, "booking": updated})


def run_forever() -> None:
    handler = partial(BookYatraHandler, directory=str(ROOT_DIR))
    while True:
        try:
            with ThreadingHTTPServer((HOST, PORT), handler) as server:
                server.allow_reuse_address = True
                server.serve_forever()
        except OSError:
            time.sleep(2)


if __name__ == "__main__":
    run_forever()
