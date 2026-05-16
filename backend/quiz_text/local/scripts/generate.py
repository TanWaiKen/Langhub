"""
CLI entry point for quiz generation.

Two modes:
  1. --scenario-file  load scenario_text output from a saved .txt file
  2. --scenario-text  provide the text inline as a string

Usage (run from the `local/` directory):

    python scripts/generate.py --scenario-file path/to/scenario.txt
    python scripts/generate.py --scenario-file path/to/scenario.txt --questions 5 --save
"""

import sys
import json
import argparse
from pathlib import Path
from datetime import datetime

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from services.quiz_generator import generate_quiz  # noqa: E402


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate a dialect comprehension quiz from scenario_text output."
    )

    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--scenario-file", dest="scenario_file", help="Path to a scenario_text .txt file")
    source.add_argument("--scenario-text", dest="scenario_text", help="Scenario text as an inline string")

    parser.add_argument("--dialect",    default="Cantonese", help="Target dialect (default: Cantonese)")
    parser.add_argument("--skill",      default="Beginner",  dest="skill_level",        help="Skill level (default: Beginner)")
    parser.add_argument("--language",   default="English",   dest="preferred_language", help="Output language (default: English)")
    parser.add_argument("--focus",      default="Kopitiam",  dest="learning_focus",     help="Scenario focus (default: Kopitiam)")
    parser.add_argument("--reference",  default="",          dest="reference_documents",help="Optional reference material (default: none)")
    parser.add_argument("--questions",  default=3,           dest="num_questions",      type=int, help="Number of questions (default: 3)")
    parser.add_argument("--max-tokens", default=4096,        type=int,   help="Max tokens (default: 4096)")
    parser.add_argument("--temperature",default=0.5,         type=float, help="Temperature 0.0-1.0 (default: 0.5)")
    parser.add_argument("--save",       action="store_true", help="Save output JSON to the output/ folder")

    return parser.parse_args()


def main() -> None:
    args = parse_args()

    if args.scenario_file:
        scenario_path = Path(args.scenario_file)
        if not scenario_path.exists():
            print(f"Error: file not found: {scenario_path}")
            sys.exit(1)
        scenario_text = scenario_path.read_text(encoding="utf-8")
        print(f"\n📄 Loaded scenario from: {scenario_path.name}")
    else:
        scenario_text = args.scenario_text
        print("\n📄 Using inline scenario text")

    print(f"🧠 Generating {args.num_questions} comprehension quiz question(s)...")
    print(f"   Dialect  : {args.dialect}")
    print(f"   Skill    : {args.skill_level}")
    print(f"   Language : {args.preferred_language}")
    print(f"   Focus    : {args.learning_focus}")
    print("   Calling Amazon Nova Pro via Bedrock...\n")

    questions = generate_quiz(
        scenario_text=scenario_text,
        dialect=args.dialect,
        skill_level=args.skill_level,
        preferred_language=args.preferred_language,
        learning_focus=args.learning_focus,
        num_questions=args.num_questions,
        reference_documents=args.reference_documents,
        max_tokens=args.max_tokens,
        temperature=args.temperature,
    )

    output_json = json.dumps(questions, ensure_ascii=False, indent=2)
    print(output_json)
    print(f"\n✅ Generated {len(questions)} question(s).")

    if args.save:
        output_dir = Path(__file__).resolve().parents[1] / "output"
        output_dir.mkdir(exist_ok=True)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = (
            f"quiz_{args.dialect}_{args.learning_focus}_{timestamp}.json"
            .replace(" ", "_")
            .replace("/", "-")
        )
        output_path = output_dir / filename
        output_path.write_text(output_json, encoding="utf-8")
        print(f"💾 Saved to: {output_path}")


if __name__ == "__main__":
    main()
