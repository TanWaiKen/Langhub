# Quiz Text API

Generates a comprehension quiz from a Malaysian Chinese dialect lesson (scenario text). Each quiz contains multiple scenario-based questions with three response options, powered by Amazon Nova Pro.

> **Prerequisite:** This API consumes the output of the [Scenario Text API](../scenario_text/README.md). Call that API first, then pass its `result` string as `scenario_text` here.

## Endpoint

```
POST https://eaa5dad7w9.execute-api.us-east-1.amazonaws.com/default/quiz_text
Content-Type: application/json
```

---

## Request Body

`scenario_text` is **required**. All other fields are optional — defaults apply when omitted.

| Field                | Type   | Required | Default       | Accepted Values |
|----------------------|--------|----------|---------------|-----------------|
| `scenario_text`      | string | ✅ Yes   | —             | The `result` string from the Scenario Text API |
| `dialect`            | string | No       | `"Cantonese"` | `"Cantonese"`, `"Hokkien"`, `"Hakka"`, `"Teochew"`, `"Mandarin"` |
| `skill_level`        | string | No       | `"Beginner"`  | `"Beginner"`, `"Intermediate"`, `"Advanced"` |
| `preferred_language` | string | No       | `"English"`   | `"English"`, `"Chinese"`, `"Bilingual"` |
| `learning_focus`     | string | No       | `"Kopitiam"`  | `"Kopitiam"`, `"Market / Wet Market"`, `"Family Gathering"`, `"Workplace"`, `"School"`, `"Medical Clinic"`, `"Public Transport"`, `"Night Market (Pasar Malam)"` |
| `num_questions`      | int    | No       | `3`           | `1` – `10` |
| `reference_documents`| string | No       | `""`          | Any free-text reference material |
| `max_tokens`         | int    | No       | `4096`        | `1` – `4096` |
| `temperature`        | float  | No       | `0.5`         | `0.0` – `1.0` |

### Minimal request

```json
{
    "scenario_text": "...the result string from the Scenario Text API..."
}
```

### Full request example

```json
{
    "scenario_text": "...the result string from the Scenario Text API...",
    "dialect": "Cantonese",
    "skill_level": "Beginner",
    "preferred_language": "English",
    "learning_focus": "Kopitiam",
    "num_questions": 3
}
```

---

## Response

### Success — `200 OK`

Returns a **JSON array** of question objects directly (not wrapped in a `result` key).

```json
[
  { ...question 1... },
  { ...question 2... },
  { ...question 3... }
]
```

Each question object follows this schema:

```json
{
  "id": 1,
  "scenario_description": "2–3 sentences describing the situation and social context.",
  "question": "How would you respond appropriately in Cantonese?",
  "options": {
    "A": {
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in the preferred language",
      "tone": "e.g. polite/formal, casual/friendly, direct/informal",
      "appropriateness": "CORRECT"
    },
    "B": {
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in the preferred language",
      "tone": "Tone description",
      "appropriateness": "INCORRECT"
    },
    "C": {
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in the preferred language",
      "tone": "Tone description",
      "appropriateness": "INCORRECT"
    }
  },
  "correct_answer": "A",
  "explanation": "Why the correct answer is best — covers cultural context, dialect particles, and when other options might be acceptable or problematic."
}
```

Each question has exactly **three options (A, B, C)**. Only one is `"CORRECT"`. The correct answer is not always A — it varies across questions.

### Real response example (truncated to 2 questions)

```json
[
  {
    "id": 1,
    "scenario_description": "You have just sat down at a busy kopitiam and want to order a coffee. The auntie behind the counter is wiping down the surface and hasn't noticed you yet. You need to get her attention politely.",
    "question": "How would you respond appropriately in Cantonese?",
    "options": {
      "A": {
        "phrase": "唔該！我要一杯咖啡。(m̀h-gōi! ngóh yiu yāt būi gā-fē.)",
        "translation": "Excuse me! I'd like one coffee.",
        "tone": "Polite and practical — the standard way to get attention and place an order",
        "appropriateness": "CORRECT"
      },
      "B": {
        "phrase": "喂！咖啡！(wai! gā-fē!)",
        "translation": "Hey! Coffee!",
        "tone": "Abrupt and rude — shouting without a greeting is considered disrespectful",
        "appropriateness": "INCORRECT"
      },
      "C": {
        "phrase": "對唔住，你好，我想要咖啡，可以嗎？(deui-m̀h-jyuh, néih hóu, ngóh séung yiu gā-fē, hó-yíh ma?)",
        "translation": "I'm sorry, hello, I would like a coffee, is that okay?",
        "tone": "Overly formal and hesitant — sounds unnatural in a casual kopitiam setting",
        "appropriateness": "INCORRECT"
      }
    },
    "correct_answer": "A",
    "explanation": "Option A uses 唔該 (m̀h-gōi), the essential Cantonese phrase for getting attention and expressing thanks for a service. In a kopitiam, calling out 唔該 loudly is completely normal and expected — it is not rude. Option B (喂) is too abrupt and skips the social courtesy entirely. Option C is grammatically correct but far too formal and hesitant for the relaxed kopitiam environment, and would sound awkward to locals."
  },
  {
    "id": 2,
    "scenario_description": "The server brings your coffee and asks if you want it hot or cold. You prefer iced coffee but want less sugar and no ice cubes — just the cold version. You need to customise your order.",
    "question": "How would you respond appropriately in Cantonese?",
    "options": {
      "A": {
        "phrase": "熱嘅。(yiht ge.)",
        "translation": "Hot one.",
        "tone": "Direct but incorrect for the situation — you wanted cold",
        "appropriateness": "INCORRECT"
      },
      "B": {
        "phrase": "凍嘅，少甜，走冰。(dung ge, síu tìhm, jáu bīng.)",
        "translation": "Cold one, less sweet, no ice.",
        "tone": "Casual and efficient — the natural way to customise a drink order",
        "appropriateness": "CORRECT"
      },
      "C": {
        "phrase": "我唔知。(ngóh m̀h-jī.)",
        "translation": "I don't know.",
        "tone": "Uncertain and unhelpful — does not communicate your preference",
        "appropriateness": "INCORRECT"
      }
    },
    "correct_answer": "B",
    "explanation": "Option B combines three key customisation phrases: 凍嘅 (cold), 少甜 (less sweet), and 走冰 (no ice). This is exactly how locals order in a kopitiam — stacking modifiers efficiently. Option A is wrong because you wanted cold, not hot. Option C (I don't know) fails to communicate any preference and would confuse the server."
  }
]
```

### Error — `400 Bad Request`

Returned when a required field is missing or an unsupported value is passed.

```json
{
    "error": "scenario_text is required and must not be empty."
}
```

```json
{
    "error": "Unsupported dialect 'Shanghainese'. Choose from: ['Cantonese', 'Hokkien', 'Hakka', 'Teochew', 'Mandarin']"
}
```

### Error — `502 Bad Gateway`

Returned when the AI model call fails.

```json
{
    "error": "Quiz generation failed: ..."
}
```

---

## Frontend Integration

### Typical two-step flow

```js
// Step 1 — get the lesson from the Scenario Text API
const scenarioRes = await fetch(
  'https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dialect: 'Cantonese',
      skill_level: 'Beginner',
      preferred_language: 'English',
      learning_focus: 'Kopitiam',
    }),
  }
);
const { result: scenarioText } = await scenarioRes.json();

// Step 2 — generate the quiz from that lesson
const quizRes = await fetch(
  'https://eaa5dad7w9.execute-api.us-east-1.amazonaws.com/default/quiz_text',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      scenario_text: scenarioText,
      dialect: 'Cantonese',
      skill_level: 'Beginner',
      preferred_language: 'English',
      learning_focus: 'Kopitiam',
      num_questions: 3,
    }),
  }
);
const questions = await quizRes.json(); // array of question objects
```

### axios

```js
import axios from 'axios';

// Step 1
const { data: scenarioData } = await axios.post(
  'https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text',
  { dialect: 'Cantonese', skill_level: 'Beginner', preferred_language: 'English', learning_focus: 'Kopitiam' }
);

// Step 2
const { data: questions } = await axios.post(
  'https://eaa5dad7w9.execute-api.us-east-1.amazonaws.com/default/quiz_text',
  {
    scenario_text: scenarioData.result,
    dialect: 'Cantonese',
    skill_level: 'Beginner',
    preferred_language: 'English',
    learning_focus: 'Kopitiam',
    num_questions: 3,
  }
);
// questions is an array — map over it to render each question
```

### Rendering a question (React example)

```tsx
interface Option {
  phrase: string;
  translation: string;
  tone: string;
  appropriateness: 'CORRECT' | 'INCORRECT';
}

interface Question {
  id: number;
  scenario_description: string;
  question: string;
  options: { A: Option; B: Option; C: Option };
  correct_answer: 'A' | 'B' | 'C';
  explanation: string;
}

function QuizCard({ q, userAnswer, onAnswer }: {
  q: Question;
  userAnswer?: string;
  onAnswer: (choice: string) => void;
}) {
  return (
    <div>
      <p>{q.scenario_description}</p>
      <p><strong>{q.question}</strong></p>
      {(['A', 'B', 'C'] as const).map((key) => (
        <button key={key} onClick={() => onAnswer(key)}>
          <strong>{key}.</strong> {q.options[key].phrase}
          <br />
          <small>{q.options[key].translation}</small>
        </button>
      ))}
      {userAnswer && (
        <div>
          <p>{userAnswer === q.correct_answer ? '✅ Correct!' : `❌ The correct answer is ${q.correct_answer}.`}</p>
          <p>{q.explanation}</p>
        </div>
      )}
    </div>
  );
}
```

---

## Notes

- The response is a **JSON array**, not an object with a `result` key — parse it directly with `response.json()`.
- `scenario_text` must be the raw `result` string from the Scenario Text API — do not pre-process or strip it.
- The API has **no authentication** — keep the URL internal / do not expose it publicly in production.
- Average response time is **15–30 seconds** (AI generation). Show a loading state.
- CORS is enabled for all origins (`*`).
