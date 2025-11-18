import { GoogleGenAI, Type } from "@google/genai";
import { Article } from '../types';

// The API key must be obtained exclusively from the environment variable `process.env.API_KEY`.
// The GoogleGenAI instance is initialized directly with this key as per the guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const searchArticles = async (query: string): Promise<Omit<Article, 'id'>[]> => {
  const prompt = `You are an AI assistant specialized in biomedical research. Your task is to find real, verifiable medical case reports related to "${query}". Return a list of up to 10 relevant articles. For each article, provide the title, authors as an array of strings, journal name, publication year as a number, a concise summary, and the direct URL to the article.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              authors: { type: Type.ARRAY, items: { type: Type.STRING } },
              journal: { type: Type.STRING },
              year: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              url: { type: Type.STRING },
            },
            required: ["title", "authors", "journal", "year", "summary", "url"],
          },
        },
      },
    });
    
    const textResponse = response.text;
    if (!textResponse) {
        throw new Error("API returned an empty response.");
    }
    const parsedArticles = JSON.parse(textResponse);
    
    if (!Array.isArray(parsedArticles)) {
        throw new Error("API did not return a valid array of articles.");
    }

    return parsedArticles;
  } catch (error) {
    console.error("Error searching for articles:", error);
    throw new Error("Failed to fetch articles. Please check your query and API key, then try again.");
  }
};

export const suggestRelatedQueries = async (query: string): Promise<string[]> => {
  const prompt = `Based on the medical research query "${query}", suggest 3 alternative or more specific queries that might yield better results for finding medical case reports. Return them as a JSON array of strings. For example: ["alternative query 1", "alternative query 2", "alternative query 3"]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const textResponse = response.text;
    if (!textResponse) return [];
    
    const suggestions = JSON.parse(textResponse);
    if (Array.isArray(suggestions)) {
      return suggestions.slice(0, 3);
    }
    return [];
  } catch (error) {
    console.error("Error suggesting queries:", error);
    return []; // Return empty array on error, don't block the UI
  }
};


export const generateManuscript = async (articles: Article[]): Promise<string> => {
    if (articles.length === 0) {
        return "Please select articles to generate a manuscript.";
    }

    const formattedArticleData = articles.map((article, index) => 
        `Case ${index + 1}:
        Title: ${article.title}
        Authors: ${article.authors.join(', ')}
        Journal: ${article.journal}, ${article.year}
        Summary: ${article.summary}
        URL: ${article.url}`
    ).join('\n\n');

    const prompt = `You are an expert medical writer. Based on the following selected case reports, please generate a manuscript for a case series.

    The manuscript should include the following sections:
    1.  ## Introduction: Briefly introduce the topic and the significance of these cases.
    2.  ## Case Presentation: Summarize the key findings from the provided cases. Do not invent new data. Synthesize the information coherently.
    3.  ## Discussion: Discuss the implications of these findings, compare them to existing literature (based on the context of the provided articles), and suggest future directions.
    4.  ## References: List all the provided articles in a numbered list at the end of the manuscript. Each reference must follow a standard citation format: "Authors. Title. Journal. Year." For example: "1. Smith J, Doe J. A Case of Something. Journal of Medicine. 2023.".

    Here are the selected case reports:
    ${formattedArticleData}

    Please format the entire output using Markdown. Use '##' for main section headings.

    IMPORTANT: If you cannot generate a complete manuscript because the provided information is insufficient or of poor quality (e.g., summaries are too short, key details are missing), do NOT generate a partial manuscript. Instead, return a single JSON object with an "error" key explaining the specific issue. For example: {"error": "The summaries of the provided articles lack sufficient clinical details to create a meaningful case presentation."}. Do not include any other text outside this JSON object.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
        });

        const textResponse = response.text;
        
        if (!textResponse) {
            throw new Error("API returned an empty response when generating manuscript.");
        }

        // Check if the model returned a specific error JSON
        try {
            if (textResponse.trim().startsWith('{') && textResponse.trim().endsWith('}')) {
                const potentialError = JSON.parse(textResponse);
                if (potentialError && potentialError.error) {
                    // This is a specific error from the model about data quality.
                    throw new Error(`AI processing error: ${potentialError.error}`);
                }
            }
        } catch (e) {
            // Not a JSON error, so it's likely the manuscript content. Proceed.
        }

        return textResponse;
    } catch (error) {
        console.error("Error generating manuscript:", error);
        if (error instanceof Error) {
            // Pass through our custom AI processing errors or other SDK errors
            throw error;
        }
        throw new Error("Failed to generate the manuscript due to an unknown issue.");
    }
};