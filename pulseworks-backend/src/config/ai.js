const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const REQUEST_TIMEOUT_MS = 15000;

// Send a prompt to the Gemini API from the backend so the API key stays private
async function requestAiSummary(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const error = new Error('AI service is not configured (missing GEMINI_API_KEY).');
    error.statusCode = 500;
    throw error;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    const error = new Error(
      err.name === 'TimeoutError'
        ? 'AI summarization request timed out.'
        : 'Could not reach the AI summarization service.'
    );
    error.statusCode = 502;
    throw error;
  }

  if (!response.ok) {
    const error = new Error('AI service failed to generate a summary.');
    error.statusCode = 502;
    throw error;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    const error = new Error('AI service returned an empty summary.');
    error.statusCode = 502;
    throw error;
  }

  return text;
}

function formatTaskLine(task) {
  const due = task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : 'N/A';
  return `- Title: ${task.title} | Priority: ${task.priority} | Status: ${task.status} | Due: ${due} | Details: ${task.description}`;
}

function generateTaskSummary(task) {
  const prompt = [
    'Summarize this task in 1-2 concise sentences highlighting the goal and urgency.',
    formatTaskLine(task),
  ].join('\n');

  return requestAiSummary(prompt);
}

function generateTasksDigest(tasks) {
  const taskLines = tasks.map(formatTaskLine).join('\n');
  const prompt = [
    'Summarize these workspace tasks in 3-4 short bullet points (top priorities, upcoming deadlines, and overall workload).',
    taskLines,
  ].join('\n');

  return requestAiSummary(prompt);
}

module.exports = {
  requestAiSummary,
  generateTaskSummary,
  generateTasksDigest,
};
