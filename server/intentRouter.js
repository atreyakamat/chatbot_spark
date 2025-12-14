const axios = require("axios");
const endpointRegistry = require("./endpointRegistry");

async function routeIntent(userMessage, sessionContext = {}) {
  const descriptions = endpointRegistry.map(e => `- ID: ${e.id}, Desc: ${e.description}`).join("\n");

  // Construct context string if we are in the middle of an action
  let contextPrompt = "";
  if (sessionContext.activeIntent) {
    contextPrompt = `
    CURRENT CONTEXT:
    The user is currently in the process of: ${sessionContext.activeIntent}.
    We have already collected: ${JSON.stringify(sessionContext.collectedParams)}.
    We are STILL MISSING these required parameters: ${JSON.stringify(sessionContext.missingParams)}.
    
    INSTRUCTIONS FOR CONTEXT:
    1. Check if the "userMessage" contains the missing parameters.
    2. If it does, extract them into "extractedParams".
    3. If the user is asking a question instead of answering, provide a "reply".
    4. If the user wants to cancel or switch topics, change the "intent".
    `;
  }

  const systemPrompt = `
    You are a helpful, friendly AI assistant for a platform.
    
    AVAILABLE TOOLS/ACTIONS:
    ${descriptions}
    
    ${contextPrompt}

    GENERAL INSTRUCTIONS:
    1. If the user asks to perform a new action, return JSON with the matching "intent".
    2. If the user is just chatting or asking questions, return JSON with "intent": null and a friendly "reply".
    3. If we are in a context (see above) and the user provides a parameter, extract it.
    4. If we are missing parameters, your "reply" should be a natural, polite question asking for the specific missing parameter.
    
    IMPORTANT: You must ALWAYS return valid JSON.
    
    Format:
    {
      "intent": "intent_id" (or null if chatting/continuing current intent),
      "extractedParams": { "key": "value" },
      "reply": "Natural language response to the user"
    }
  `;

  // Prepare messages array with history
  // We exclude the very last user message from history because it's passed as 'userMessage' argument
  // and we want to append it at the end explicitly.
  const previousMessages = sessionContext.history 
    ? sessionContext.history.slice(0, -1) 
    : [];

  try {
    const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
      model: process.env.OPENROUTER_MODEL || "openai/gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        ...previousMessages,
        { role: "user", content: userMessage }
      ]
    }, {
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      }
    });

    const content = response.data.choices[0].message.content;
    const jsonStr = content.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("AI Routing Error:", error);
    return { intent: null, reply: "I'm having trouble connecting to my brain right now.", confidence: 0 };
  }
}

module.exports = { routeIntent };
