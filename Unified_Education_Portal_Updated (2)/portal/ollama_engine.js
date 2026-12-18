/**
 * EduPortal Ollama Local LLM Engine (v2.0)
 * Connects to local Ollama service running on http://localhost:11434
 * Uses Retrieval-Augmented Generation (RAG) by injecting live student MySQL context.
 */

export async function checkOllamaHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("http://localhost:11434/api/tags", { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      const models = data.models || [];
      const defaultModel = models.length > 0 ? (models[0].name || models[0].model) : "llama3:latest";
      return {
        available: true,
        models: models.map(m => m.name || m.model),
        defaultModel
      };
    }
    return { available: false, models: [], defaultModel: null };
  } catch (err) {
    return { available: false, models: [], defaultModel: null, error: err.message };
  }
}

export async function generateOllamaResponse({ prompt, student, history = [], contextData = {} }) {
  const health = await checkOllamaHealth();
  if (!health.available) {
    return { success: false, reason: "Ollama service offline" };
  }

  const modelToUse = health.defaultModel || "llama3:latest";

  // Destructure student context
  const {
    results = [],
    attendanceRows = [],
    assignments = [],
    scholarships = [],
    internships = [],
    placements = [],
    complaints = [],
    exams = []
  } = contextData;

  // Build RAG System Prompt with live MySQL data
  const systemPrompt = `You are EduPortal AI, an intelligent academic assistant for student ${student?.name || 'Student'} (${student?.id || 'U001'}) in ${student?.dept || 'Computer Science'}.
Live MySQL Academic Records:
- CGPA: ${student?.gpa || '8.75'}
- Overall Attendance: ${student?.attendance || '89.5%'}
- Subject Grades: ${JSON.stringify(results.map(r => ({ subject: r.subject, total: r.total, grade: r.grade })))}
- Subject Attendance: ${JSON.stringify(attendanceRows.map(a => ({ subject: a.subject, attended: a.attended, total: a.total })))}
- Pending Assignments: ${JSON.stringify(assignments.filter(a => a.status === 'Pending').map(a => ({ subject: a.subject, title: a.title, due: a.due })))}
- Upcoming Exams: ${JSON.stringify(exams.map(e => ({ title: e.title, subject: e.subject, date: e.exam_date || e.date })))}
- Placements: ${JSON.stringify(placements.map(p => ({ company: p.company, role: p.role, pkg: p.package_amt })))}

Instructions:
1. Answer clearly, accurately, and concisely using the student's live records when relevant.
2. Use clean Markdown (headers, bullet points, and fenced code blocks like \`\`\`java).
3. If greeting, be warm and helpful. Keep responses under 200 words unless detail/code is explicitly requested.`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000);

    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: modelToUse,
        system: systemPrompt,
        prompt: prompt,
        stream: false,
        options: {
          num_predict: 256,
          temperature: 0.7
        }
      })
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return {
        success: true,
        reply: data.response.trim(),
        model: modelToUse,
        provider: `Ollama Local LLM (${modelToUse})`
      };
    }
    return { success: false, reason: `Ollama API returned HTTP ${res.status}` };
  } catch (err) {
    console.warn("Ollama generate note (falling back to Cognitive AI):", err.message);
    return { success: false, reason: err.message };
  }
}
