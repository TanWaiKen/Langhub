"""
CLI entry point for scenario text generation.

Usage (run from the `local/` directory):
    python scripts/generate.py
    python scripts/generate.py --dialect Hokkien --skill Intermediate --language Bilingual
    python scripts/generate.py --focus "Night Market (Pasar Malam)" --support "ADHD Support"

All arguments are optional — defaults match the spec:
    dialect   = Cantonese
    skill     = Beginner
    language  = English
    support   = Standard Learning
    focus     = Kopitiam
"""

import sys
import argparse
from pathlib import Path
from datetime import datetime

# Allow imports from the `local/` package root
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from services.text_generator import generate_scenario_text  # noqa: E402


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate Malaysian dialect learning content via Amazon Nova Pro."
    )
    parser.add_argument(
        "--dialect",
        default="Cantonese",
        help="Target dialect (default: Cantonese)",
    )
    parser.add_argument(
        "--skill",
        default="Beginner",
        dest="skill_level",
        help="Skill level: Beginner | Intermediate | Advanced (default: Beginner)",
    )
    parser.add_argument(
        "--language",
        default="English",
        dest="preferred_language",
        help="Output language: English | Chinese | Bilingual (default: English)",
    )
    parser.add_argument(
        "--support",
        default="Standard Learning",
        dest="learning_support",
        help="Learning support style (default: Standard Learning)",
    )
    parser.add_argument(
        "--focus",
        default="Kopitiam",
        dest="learning_focus",
        help="Scenario / learning focus (default: Kopitiam)",
    )
    parser.add_argument(
        "--reference",
        default="",
        dest="reference_documents",
        help="Optional reference material text (default: none)",
    )
    parser.add_argument(
        "--max-tokens",
        type=int,
        default=2048,
        help="Max tokens in the response (default: 2048)",
    )
    parser.add_argument(
        "--temperature",
        type=float,
        default=0.7,
        help="Sampling temperature 0.0–1.0 (default: 0.7)",
    )
    parser.add_argument(
        "--save",
        action="store_true",
        help="Save output to the output/ folder as a timestamped .txt file",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    print(f"\n🌏 Generating {args.dialect} learning content...")
    print(f"   Focus      : {args.learning_focus}")
    print(f"   Skill      : {args.skill_level}")
    print(f"   Language   : {args.preferred_language}")
    print(f"   Support    : {args.learning_support}")
    print("   Calling Amazon Nova Pro via Bedrock...\n")

    result = generate_scenario_text(
        dialect=args.dialect,
        skill_level=args.skill_level,
        preferred_language=args.preferred_language,
        learning_support=args.learning_support,
        learning_focus=args.learning_focus,
        reference_documents=args.reference_documents,
        max_tokens=args.max_tokens,
        temperature=args.temperature,
    )

    print(result)

    if args.save:
        output_dir = Path(__file__).resolve().parents[1] / "output"
        output_dir.mkdir(exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = (
            f"{args.dialect}_{args.learning_focus}_{timestamp}.txt"
            .replace(" ", "_")
            .replace("/", "-")
        )
        output_path = output_dir / filename
        output_path.write_text(result, encoding="utf-8")
        print(f"\n✅ Saved to: {output_path}")


if __name__ == "__main__":
    main()
