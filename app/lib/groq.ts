const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

export async function analyzeResume(
    resumeText: string,
    instructions: string
): Promise<string> {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey) {
        throw new Error(
            "Missing Groq API key. Add VITE_GROQ_API_KEY to your .env file (get a free key at https://console.groq.com/keys)"
        );
    }

    const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [
                { role: "system", content: instructions },
                { role: "user", content: `Here is the resume:\n\n${resumeText}` },
            ],
            response_format: { type: "json_object" },
            temperature: 0.4,
        }),
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Groq API error (${response.status}): ${err}`);
    }

    const data = await response.json();
    return data.choices[0].message.content as string;
}
