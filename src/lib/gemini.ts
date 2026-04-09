import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateTenantReport = async (tenantData: any, publicRecords: any[]) => {
  const prompt = `
    You are an expert tenant screening analyst. Analyze the following tenant application data and public record findings to provide a comprehensive, easy-to-understand report for a landlord.
    
    Tenant Data:
    ${JSON.stringify(tenantData, null, 2)}
    
    Public Record Findings:
    ${JSON.stringify(publicRecords, null, 2)}
    
    Provide a report in JSON format with the following structure:
    {
      "summary": "A high-level overview of the applicant's suitability.",
      "creditScoreEstimate": "An estimated credit health rating (e.g., Excellent, Good, Fair, Poor) based on employment and history.",
      "employmentStatus": "Verified/Unverified with details.",
      "evictionRisk": "Low/Medium/High with reasoning.",
      "redFlags": ["List of any concerning patterns"],
      "recommendation": "Approve / Approve with Conditions / Deny",
      "deepDivePreview": "A teaser of what a deeper AI analysis would reveal (e.g., 'Deeper analysis would investigate the 2022 dismissed eviction in more detail')."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            creditScoreEstimate: { type: Type.STRING },
            employmentStatus: { type: Type.STRING },
            evictionRisk: { type: Type.STRING },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendation: { type: Type.STRING },
            deepDivePreview: { type: Type.STRING }
          },
          required: ["summary", "creditScoreEstimate", "employmentStatus", "evictionRisk", "redFlags", "recommendation", "deepDivePreview"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
};

export const performDeepDive = async (reportData: any) => {
  const prompt = `
    Perform a DEEP DIVE analysis on this tenant report. Look past the basic requirements. 
    Investigate potential patterns, social stability indicators, and long-term reliability.
    
    Report Data:
    ${JSON.stringify(reportData, null, 2)}
    
    Provide a detailed analysis in JSON format:
    {
      "detailedAnalysis": "A multi-paragraph deep dive into the applicant's background.",
      "riskMitigationTips": ["Specific advice for the landlord if they choose to rent to this person"],
      "longTermProjection": "How likely this tenant is to stay for 2+ years.",
      "totalCost": "$28.74"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detailedAnalysis: { type: Type.STRING },
            riskMitigationTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            longTermProjection: { type: Type.STRING },
            totalCost: { type: Type.STRING }
          },
          required: ["detailedAnalysis", "riskMitigationTips", "longTermProjection", "totalCost"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Deep Dive Error:", error);
    throw error;
  }
};
