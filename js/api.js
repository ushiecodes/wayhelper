import { API_ENDPOINT, SYSTEM_PROMPT } from './config.js';
import { getApiKey } from './storage.js';

export async function callGemini({ title, notes, lat, lng, primaryBase64, surroundingBase64, primaryMimeType, surroundingMimeType, onLoadStart, onLoadEnd }) {
    onLoadStart();
    const apiKey = getApiKey();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
        // Native Gemini REST format requires the key in the URL, not in the Headers
        const response = await fetch(`${API_ENDPOINT}?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            signal: controller.signal,
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: SYSTEM_PROMPT }]
                },
                contents: [{
                    role: "user",
                    parts: [
                        { text: `WAYSPOT TITLE: ${title}\nUSER NOTES: ${notes}\nCOORDINATES: ${lat}, ${lng}` },
                        // FIX: was hardcoded 'image/jpeg' for both — now uses actual file MIME type
                        { inlineData: { mimeType: primaryMimeType || 'image/jpeg', data: primaryBase64 } },
                        { inlineData: { mimeType: surroundingMimeType || 'image/jpeg', data: surroundingBase64 } }
                    ]
                }],
                generationConfig: {
                    responseMimeType: "application/json",
                    maxOutputTokens: 1024
                }
            })
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            if (response.status === 400) throw new Error("Bad Request: Ensure your images are standard JPEGs/PNGs.");
            if (response.status === 401 || response.status === 403) throw new Error("Invalid API key. Please update it in settings.");
            if (response.status === 429) throw new Error("API rate limit exceeded. Try again in a minute.");
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        
        // Extract native Gemini response text
        const raw = data.candidates[0].content.parts[0].text;
        
        // JSON extraction fallback (strip markdown just in case)
        let cleanJson = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
        const startIndex = cleanJson.indexOf('{');
        const endIndex = cleanJson.lastIndexOf('}');
        
        if (startIndex !== -1 && endIndex !== -1) {
            cleanJson = cleanJson.substring(startIndex, endIndex + 1);
        }

        const parsedData = JSON.parse(cleanJson);
        onLoadEnd();
        return parsedData;

    } catch (err) {
        onLoadEnd();
        if (err.name === 'AbortError') {
            throw new Error("Network timeout. Please check your connection and try again.");
        }
        throw new Error(err.message || "Response parsing failed. Check API key and try again.");
    }
}
