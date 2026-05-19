"""
test_api.py — Manual API tester for createPodcast endpoint

Usage:
    python test_api.py                        # runs default test case
    python test_api.py --focus "dim sum"      # custom learning focus
    python test_api.py --dialect Mandarin --level intermediate
    python test_api.py --all                  # runs all test cases

Requirements:
    pip install requests
"""

import argparse
import json
import time
import requests

API_URL = "https://ezjwdrguw5.execute-api.us-east-1.amazonaws.com/default/createPodcast"

# ── Colour helpers ────────────────────────────────────────────────────────────
GREEN  = "\033[92m"
RED    = "\033[91m"
YELLOW = "\033[93m"
CYAN   = "\033[96m"
RESET  = "\033[0m"

def ok(msg):    print(f"{GREEN}✔  {msg}{RESET}")
def fail(msg):  print(f"{RED}✘  {msg}{RESET}")
def info(msg):  print(f"{CYAN}ℹ  {msg}{RESET}")
def warn(msg):  print(f"{YELLOW}⚠  {msg}{RESET}")


# ── Core request function ─────────────────────────────────────────────────────
def call_api(payload: dict, timeout: int = 120) -> dict:
    """Send POST request and return parsed response dict."""
    info(f"POST {API_URL}")
    info(f"Payload: {json.dumps(payload, ensure_ascii=False)}")
    print()

    start = time.time()
    response = requests.post(API_URL, json=payload, timeout=timeout)
    elapsed = time.time() - start

    print(f"  Status code : {response.status_code}")
    print(f"  Time taken  : {elapsed:.1f}s")
    print()

    try:
        data = response.json()
    except json.JSONDecodeError:
        fail("Response is not valid JSON")
        print(response.text)
        return {}

    print("  Response body:")
    print(json.dumps(data, indent=4, ensure_ascii=False))
    print()
    return data, response.status_code


# ── Individual test cases ─────────────────────────────────────────────────────
def test_success_basic():
    """Happy path — all three fields provided."""
    print(f"\n{'='*60}")
    print("TEST: Basic success (Cantonese, beginner, kopitiam)")
    print('='*60)
    data, status = call_api({
        "learning_focus": "kopitiam culture",
        "dialect": "Cantonese",
        "skill_level": "beginner",
    })
    assert status == 200,                   f"Expected 200, got {status}"
    assert data.get("status") == "success", f"Expected success, got: {data.get('status')}"
    assert "s3_url" in data,                "Missing s3_url in response"
    assert "job_id" in data,                "Missing job_id in response"
    assert data.get("segments", 0) > 0,     "Expected at least 1 segment"
    ok(f"job_id   : {data['job_id']}")
    ok(f"segments : {data['segments']}")
    ok(f"s3_url   : {data['s3_url']}")
    return data


def test_success_mandarin():
    """Mandarin dialect, intermediate level."""
    print(f"\n{'='*60}")
    print("TEST: Mandarin, intermediate, ordering dim sum")
    print('='*60)
    data, status = call_api({
        "learning_focus": "ordering dim sum at a restaurant",
        "dialect": "Mandarin",
        "skill_level": "intermediate",
    })
    assert status == 200,                   f"Expected 200, got {status}"
    assert data.get("status") == "success", f"Expected success, got: {data.get('status')}"
    ok(f"job_id   : {data['job_id']}")
    ok(f"s3_url   : {data['s3_url']}")
    return data


def test_defaults_only():
    """Only required field — dialect and skill_level should default."""
    print(f"\n{'='*60}")
    print("TEST: Defaults only (only learning_focus provided)")
    print('='*60)
    data, status = call_api({
        "learning_focus": "shopping at a wet market",
    })
    assert status == 200,                   f"Expected 200, got {status}"
    assert data.get("status") == "success", f"Expected success, got: {data.get('status')}"
    ok(f"job_id   : {data['job_id']}")
    ok(f"s3_url   : {data['s3_url']}")
    return data


def test_missing_learning_focus():
    """Should return 400 when learning_focus is missing."""
    print(f"\n{'='*60}")
    print("TEST: Missing learning_focus → expect 400")
    print('='*60)
    data, status = call_api({
        "dialect": "Cantonese",
        "skill_level": "beginner",
    })
    assert status == 400,                 f"Expected 400, got {status}"
    assert data.get("status") == "error", f"Expected error status, got: {data.get('status')}"
    ok(f"Correctly returned 400: {data.get('message')}")


def test_empty_body():
    """Should return 400 when body is empty."""
    print(f"\n{'='*60}")
    print("TEST: Empty body → expect 400")
    print('='*60)
    data, status = call_api({})
    assert status == 400,                 f"Expected 400, got {status}"
    assert data.get("status") == "error", f"Expected error status, got: {data.get('status')}"
    ok(f"Correctly returned 400: {data.get('message')}")


# ── Single custom test ────────────────────────────────────────────────────────
def test_custom(focus: str, dialect: str, level: str, video: str):
    print(f"\n{'='*60}")
    print(f"TEST: Custom — focus='{focus}', dialect={dialect}, level={level}, video={video}")
    print('='*60)
    data, status = call_api({
        "learning_focus": focus,
        "dialect": dialect,
        "skill_level": level,
        "generate_video": video,
    })
    if status == 200 and data.get("status") == "success":
        ok(f"job_id   : {data['job_id']}")
        ok(f"segments : {data['segments']}")
        ok(f"s3_url   : {data['s3_url']}")
    else:
        fail(f"Request failed — status {status}: {data.get('message', 'unknown error')}")


# ── Run all tests ─────────────────────────────────────────────────────────────
def run_all():
    results = []

    tests = [
        ("Basic success (Cantonese beginner)",  test_success_basic),
        ("Mandarin intermediate",               test_success_mandarin),
        ("Defaults only",                       test_defaults_only),
        ("Missing learning_focus → 400",        test_missing_learning_focus),
        ("Empty body → 400",                    test_empty_body),
    ]

    for name, fn in tests:
        try:
            fn()
            results.append((name, True, None))
        except AssertionError as e:
            fail(f"ASSERTION FAILED: {e}")
            results.append((name, False, str(e)))
        except requests.exceptions.Timeout:
            warn("Request timed out (>120s)")
            results.append((name, False, "Timeout"))
        except Exception as e:
            fail(f"Unexpected error: {e}")
            results.append((name, False, str(e)))

    # Summary
    print(f"\n{'='*60}")
    print("SUMMARY")
    print('='*60)
    passed = sum(1 for _, p, _ in results if p)
    for name, passed_flag, err in results:
        if passed_flag:
            ok(name)
        else:
            fail(f"{name}  →  {err}")
    print()
    print(f"  {passed}/{len(results)} tests passed")
    print()


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Test the createPodcast API")
    parser.add_argument("--focus",   default="kopitiam culture",  help="learning_focus value")
    parser.add_argument("--dialect", default="Cantonese",         choices=["Cantonese", "Mandarin"])
    parser.add_argument("--level",   default="beginner",          choices=["beginner", "intermediate", "advanced"])
    parser.add_argument("--video",   default="no",                choices=["yes", "no"], help="Generate video instead of audio")
    parser.add_argument("--all",     action="store_true",         help="Run all test cases")
    args = parser.parse_args()

    if args.all:
        run_all()
    else:
        test_custom(args.focus, args.dialect, args.level, args.video)
