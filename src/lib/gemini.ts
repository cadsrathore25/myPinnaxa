import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateIdeaEvaluation(idea: any) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Evaluate this comprehensive business idea for myPinnaaxa (Pinnaxa Industries):
    Title: ${idea.title}
    Category: ${idea.category}
    Description: ${idea.description}
    Website: ${idea.website_link}
    Financials: ${idea.financial_details}
    Profitability: ${idea.profitability_analysis}
    Competition: ${idea.competition_analysis}
    Regulatory: ${idea.regulatory_details}
    Investment: ${idea.investment_required}
    
    Provide a deep-dive analysis including:
    1. SWOT Analysis
    2. Risk Assessment (Regulatory, Financial, Competitive)
    3. Suggested Improvements
    4. Action Plan for Execution
    5. Profitability Verification`,
  });
  return response.text;
}

export async function generateShipmentRiskSummary(shipment: any) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Analyze the risk for this shipment:
    Product: ${shipment.product}
    Quantity: ${shipment.quantity}
    Buyer: ${shipment.buyer}
    Country: ${shipment.country}
    ETA: ${shipment.eta}
    
    Identify potential logistics, payment, or customs risks.`,
  });
  return response.text;
}

export async function generateWeeklyReport(data: any) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Generate a professional weekly executive summary for Pinnaxa Industries based on this data:
    ${JSON.stringify(data)}
    
    Include:
    1. Overall Performance
    2. Key Shipment Updates
    3. Critical Risks
    4. Strategic Recommendations`,
  });
  return response.text;
}
