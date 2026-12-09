import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export const generateProductDescription = async (req, res) => {
    try {
        const { name } = req.body;

        const prompt = `
        Write a professional product description for an online store.

        Product name: ${name}

        Requirements:
        - Length: 100 to 150 words
        - Tone: Clear, professional, and attractive for e-commerce
        - Accuracy: Do not invent false specifications
        - Formatting Rules:
        * Do NOT use Markdown bold syntax (no ** symbols).
        * Use emojis.
        * Use the bullet symbol "• " for key features (do NOT use asterisks * for bullets).
        * Structure: 1 short intro paragraph, 3-4 bullet points, and 1 short closing call-to-action sentence.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: prompt
        });
  
        res.status(200).json({
            description: response.text
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to generate product description"
        });
    }
};