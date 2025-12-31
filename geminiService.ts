
import { GoogleGenAI, Type } from "@google/genai";
import { Habit } from "../types";

// Always use the required initialization format with process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDiaryEntry = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      // Use 'gemini-3-flash-preview' for basic text tasks
      model: 'gemini-3-flash-preview',
      contents: `Analyze this diary entry. Provide a brief sentiment summary (e.g., "Joyful / 快乐") and 3-5 relevant tags in "English / Chinese" format. Entry: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["sentiment", "tags"]
        }
      }
    });
    // response.text is a property, not a method.
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { sentiment: 'Error / 错误', tags: ['Manual Review / 需人工复核'] };
  }
};

export const getHabitMotivation = async (habits: Habit[], streak: number) => {
    try {
        const habitNames = habits.map(h => h.title).join(', ');
        const response = await ai.models.generateContent({
            // Use 'gemini-3-flash-preview' for basic text tasks
            model: 'gemini-3-flash-preview',
            contents: `The user is tracking these habits: ${habitNames}. They have a current streak of ${streak} days. Give a short, vintage-style inspiring quote or encouragement (max 30 words) in the format "English sentence. / 中文句子。"`,
        });
        return response.text;
    } catch (e) {
        return "Consistency is the key. / 坚持是成功的关键。";
    }
};

export const generateWeeklyReport = async (data: any) => {
    try {
        const prompt = `
            You are a vintage newspaper editor from the 1920s. Write a short, witty, and engaging "Weekly Gazette" article based on this user's data from the last 7 days.
            
            Data:
            - Moods: ${JSON.stringify(data.moods)}
            - Diary Summaries: ${JSON.stringify(data.diaries)}
            - Habits Completed: ${data.habits}
            - Resolutions Achieved: ${JSON.stringify(data.resolutions || [])}

            Output JSON format:
            {
                "headline": "A catchy, old-school headline (Bilingual English & Chinese / 双语标题)",
                "article": "A 100-150 word article summarizing their week. Write in a bilingual style. Be creative! Mention their moods, habits and achieved goals as if reporting news."
            }
        `;
        const response = await ai.models.generateContent({
            // Use 'gemini-3-flash-preview' for summarization tasks
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        headline: { type: Type.STRING },
                        article: { type: Type.STRING }
                    },
                    required: ["headline", "article"]
                }
            }
        });
        return JSON.parse(response.text || '{}');
    } catch (error) {
        console.error("Gazette Generation Error:", error);
        return { headline: "Printing Error / 印刷错误", article: "The press machine jammed. / 印刷机卡纸了。" };
    }
};
