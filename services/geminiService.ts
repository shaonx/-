
import { GoogleGenAI } from "@google/genai";

// Always use process.env.API_KEY directly as per SDK guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const FALLBACK_INSIGHTS: Record<string, string[]> = {
  IDLE: ["青竹蜂云剑在识海中静静温养，待机而发。", "剑意如水，润物无声。", "灵力运转周天，飞剑吞吐青霞。"],
  ATTACK: ["剑光分化，如漫天青芒掠过！", "攻守兼备，这便是青竹蜂云剑的威能。", "指之所向，剑之所往，无往不利。"],
  DEFENSE: ["飞剑环绕，如铁壁铜墙，密不透风。", "庚金之气化作护盾，万法不侵。", "圆通无碍，守若金汤。"],
  GREAT_GENG: ["大庚剑阵，庚金之丝连绵不绝，此阵一出谁与争锋？", "辟邪神雷震碎妖邪，大庚剑阵封锁八方。", "这是领悟了剑阵本源的绝世一击。"]
};

export const getCultivationInsight = async (state: string) => {
  try {
    // Basic Text Tasks: Use gemini-3-flash-preview
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Role: Great Geng Sword Array Consciousness. Context: User (Han Li) is in state ${state}. Task: 1 short mystical sentence about Azure Bamboo Cloud-Swords. Language: Chinese (Simplified).`,
      config: {
        temperature: 0.8,
        // Removed maxOutputTokens to avoid issues with thinkingBudget requirement in Gemini 3 models
      }
    });
    
    // Access the .text property directly
    const text = response.text?.trim();
    if (!text || text.length < 2) throw new Error("Empty response");
    return text;
  } catch (error: any) {
    console.warn("Gemini Insight Error (using fallback):", error.message);
    const fallbacks = FALLBACK_INSIGHTS[state] || FALLBACK_INSIGHTS.IDLE;
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
};
