/**
 * Scenario QA Service
 * Calls the Scenario QA Lambda to ask follow-up questions about generated scenarios,
 * receiving knowledge-grounded answers with citations from dialect learning documents.
 */

const ENDPOINT = import.meta.env.VITE_SCENARIO_QA_ENDPOINT as string | undefined
  ?? 'https://4raxh5dr3c.execute-api.us-east-1.amazonaws.com/default/scenario_qa';

/** Request payload sent to the Scenario QA Lambda */
export interface ScenarioQaRequest {
  question: string;
  scenarioContext?: string;
}

/** A citation reference from the knowledge base */
export interface Citation {
  source: string;
  text: string;
}

/** Response received from the Scenario QA Lambda */
export interface ScenarioQaResponse {
  answer?: string;
  citations?: Citation[];
  error?: string;
}

/**
 * Ask a follow-up question about a scenario using the RAG Knowledge Base.
 * Includes a 30-second timeout via AbortController.
 * Returns a ScenarioQaResponse with the answer and citations,
 * or a descriptive error message on failure.
 */
export async function askQuestion(request: ScenarioQaRequest): Promise<ScenarioQaResponse> {
  // Client-side validation: reject empty or whitespace-only questions
  if (!request.question || !request.question.trim()) {
    return { error: 'Question cannot be empty' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout

  try {
    const body: Record<string, string> = { question: request.question };
    if (request.scenarioContext) {
      body.scenario_context = request.scenarioContext;
    }

    const resp = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!resp.ok) {
      const errorData = await resp.json().catch(() => ({}));
      const errorMessage = errorData?.error || `Request failed with status ${resp.status}`;
      return { error: errorMessage };
    }

    const data = await resp.json();
    return {
      answer: data.answer,
      citations: data.citations?.map((c: { source_uri?: string; text_excerpt?: string }) => ({
        source: c.source_uri ?? '',
        text: c.text_excerpt ?? '',
      })),
    };
  } catch (e: unknown) {
    clearTimeout(timeout);
    if (e instanceof Error && e.name === 'AbortError') {
      return {
        error: 'Request timed out. The service may be under heavy load.',
      };
    }
    const message = e instanceof Error ? e.message : String(e);
    return {
      error: `Network error: ${message}`,
    };
  }
}
