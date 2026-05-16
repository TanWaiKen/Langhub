# Scenario Text API

Generates Malaysian Chinese dialect learning content for a given scenario using Amazon Nova Pro.

## Endpoint

```
POST https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text
Content-Type: application/json
```

---

## Request Body

All fields are **optional** — defaults apply when omitted.

| Field                | Type   | Default            | Accepted Values |
|----------------------|--------|--------------------|-----------------|
| `dialect`            | string | `"Cantonese"`      | `"Cantonese"`, `"Hokkien"`, `"Hakka"`, `"Teochew"`, `"Mandarin"` |
| `skill_level`        | string | `"Beginner"`       | `"Beginner"`, `"Intermediate"`, `"Advanced"` |
| `preferred_language` | string | `"English"`        | `"English"`, `"Chinese"`, `"Bilingual"` |
| `learning_support`   | string | `"Standard Learning"` | `"Standard Learning"`, `"ADHD Support"`, `"Dyslexia Support"`, `"Visual Learning Preference"`, `"Auditory Learning Preference"`, `"Step by Step Processing"` |
| `learning_focus`     | string | `"Kopitiam"`       | `"Kopitiam"`, `"Market / Wet Market"`, `"Family Gathering"`, `"Workplace"`, `"School"`, `"Medical Clinic"`, `"Public Transport"`, `"Night Market (Pasar Malam)"` |
| `reference_documents`| string | `""`               | Any free-text reference material |
| `max_tokens`         | int    | `2048`             | `1` – `4096` |
| `temperature`        | float  | `0.7`              | `0.0` – `1.0` |

### Minimal request (all defaults)

```json
{}
```

### Full request example

```json
{
    "dialect": "Cantonese",
    "skill_level": "Beginner",
    "preferred_language": "English",
    "learning_support": "Standard Learning",
    "learning_focus": "Kopitiam"
}
```

---

## Response

### Success — `200 OK`

```json
{
    "result": "...generated markdown text..."
}
```

The `result` value is a **markdown-formatted string** with four sections:

```
### Scene Description
<paragraph describing the scenario>

### Key Vocabulary
1. **word (romanization)** - meaning
2. ...

### Cultural Notes
<paragraphs explaining cultural context and usage>

### Particle Explanation
1. **particle (romanization)**: explanation + example sentence
2. ...
```

### Real response example

```json
{
    "result": "### Scene Description\n\nImagine stepping into a vibrant **kopitiam**...\n\n### Key Vocabulary\n\n1. **早晨 (zou2 san4)** - Good morning\n2. **咖啡 (gaa1 fe1)** - Coffee\n..."
}
```

The `result` string contains `\n` newline characters — render it as markdown on the frontend.

### Error — `400 Bad Request`

Returned when an unsupported value is passed for a validated field.

```json
{
    "error": "Unsupported dialect 'Shanghainese'. Choose from: ['Cantonese', 'Hokkien', 'Hakka', 'Teochew', 'Mandarin']"
}
```

### Error — `502 Bad Gateway`

Returned when the AI model call fails.

```json
{
    "error": "Model invocation failed: ..."
}
```

---

## Frontend Integration

### fetch (vanilla JS)

```js
const response = await fetch(
  'https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dialect: 'Cantonese',
      skill_level: 'Beginner',
      preferred_language: 'English',
      learning_support: 'Standard Learning',
      learning_focus: 'Kopitiam',
    }),
  }
);

const data = await response.json();
// data.result is a markdown string — pass it to your markdown renderer
console.log(data.result);
```

### axios

```js
import axios from 'axios';

const { data } = await axios.post(
  'https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text',
  {
    dialect: 'Cantonese',
    skill_level: 'Beginner',
    preferred_language: 'English',
    learning_support: 'Standard Learning',
    learning_focus: 'Kopitiam',
  }
);

// data.result is a markdown string
console.log(data.result);
```

### Rendering the result

The `result` field is markdown. Use any markdown renderer — for example in React:

```bash
npm install react-markdown
```

```tsx
import ReactMarkdown from 'react-markdown';

<ReactMarkdown>{data.result}</ReactMarkdown>
```

---

## Notes

- The API has **no authentication** — keep the URL internal / do not expose it publicly in production.
- Average response time is **10–20 seconds** (AI generation). Show a loading state.
- CORS is enabled for all origins (`*`).
