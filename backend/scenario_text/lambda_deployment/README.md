# scenario_text — Lambda Deployment

## Structure

```
lambda_deployment/
├── handler.py              ← Lambda entry point  (handler.lambda_handler)
├── requirements.txt        ← Python deps for packaging
├── package_lambda.ps1      ← PowerShell packaging + optional deploy script
├── config/
│   ├── __init__.py
│   └── settings.py         ← Reads env vars (no .env file)
└── services/
    ├── __init__.py
    ├── bedrock_client.py   ← boto3 Nova Pro invocation (uses IAM role)
    ├── prompt_builder.py   ← Assembles the prompt from 5 parameters
    └── text_generator.py   ← Combines builder + client
```

## Package & Deploy

```powershell
# Package only → produces scenario_text_lambda.zip
.\package_lambda.ps1

# Package + deploy to an existing Lambda function
.\package_lambda.ps1 -Deploy -FunctionName "langhub-scenario-text" -Region "us-east-1"
```

## Lambda Configuration

| Setting   | Value                    |
|-----------|--------------------------|
| Handler   | `handler.lambda_handler` |
| Runtime   | Python 3.12              |
| Timeout   | 30 s                     |
| Memory    | 256 MB                   |

## IAM Execution Role

The function needs **no hardcoded credentials**. Attach this inline policy to the execution role:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "bedrock:InvokeModel",
      "Resource": "arn:aws:bedrock:*::foundation-model/amazon.nova-pro-v1:0"
    }
  ]
}
```

## Environment Variables (optional overrides)

| Variable          | Default                    | Description                  |
|-------------------|----------------------------|------------------------------|
| `AWS_REGION`      | `us-east-1`                | Bedrock region               |
| `BEDROCK_MODEL_ID`| `amazon.nova-pro-v1:0`     | Model to invoke              |
| `MAX_TOKENS`      | `2048`                     | Max response tokens          |
| `TEMPERATURE`     | `0.7`                      | Sampling temperature         |

## Event Payload

Works with both **direct invocation** and **API Gateway proxy** (body is auto-parsed).

```json
{
    "dialect":              "Cantonese",
    "skill_level":          "Beginner",
    "preferred_language":   "English",
    "learning_support":     "Standard Learning",
    "learning_focus":       "Kopitiam",
    "reference_documents":  "",
    "max_tokens":           2048,
    "temperature":          0.7
}
```

All fields are optional — defaults apply when omitted.

## Response

```json
{
    "statusCode": 200,
    "body": "{\"result\": \"...generated learning content...\"}"
}
```
