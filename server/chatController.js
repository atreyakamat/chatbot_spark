const endpointRegistry = require("./endpointRegistry");
const { routeIntent } = require("./intentRouter");
const { executeEndpoint } = require("./executor");

// Simple in-memory session store (Use Redis for production)
const sessions = {};

async function handleChat(sessionId, userMessage, authToken, baseUrl) {
  // 1. Initialize session
  if (!sessions[sessionId]) {
    sessions[sessionId] = { 
      activeIntent: null, 
      collectedParams: {},
      history: [] // Initialize history
    };
  }
  const session = sessions[sessionId];

  // Add User Message to History
  session.history.push({ role: "user", content: userMessage });

  // Keep history manageable (last 10 messages)
  if (session.history.length > 10) session.history.shift();

  // 2. Prepare Context for AI (What are we waiting for?)
  let missingParams = [];
  if (session.activeIntent) {
    const registryItem = endpointRegistry.find(e => e.id === session.activeIntent);
    if (registryItem) {
      missingParams = registryItem.requiredParams.filter(p => !session.collectedParams[p]);
    }
  }

  // 3. Ask AI to process the message with context
  // We pass the current state so the AI knows if we are looking for params
  const aiResult = await routeIntent(userMessage, {
    activeIntent: session.activeIntent,
    collectedParams: session.collectedParams,
    missingParams: missingParams,
    history: session.history // Pass history to router
  });

  // 4. Update State based on AI response
  
  // If AI detected a NEW intent (switching topics), update it
  if (aiResult.intent && aiResult.intent !== session.activeIntent) {
    session.activeIntent = aiResult.intent;
    session.collectedParams = {}; // Reset params for new intent
    // Re-calculate missing params for the new intent
    const registryItem = endpointRegistry.find(e => e.id === session.activeIntent);
    missingParams = registryItem ? registryItem.requiredParams : [];
  }

  // If AI extracted parameters, save them
  if (aiResult.extractedParams) {
    session.collectedParams = { ...session.collectedParams, ...aiResult.extractedParams };
  }

  // 5. Check if we are ready to execute
  if (session.activeIntent) {
    const registryItem = endpointRegistry.find(e => e.id === session.activeIntent);
    const stillMissing = registryItem.requiredParams.filter(p => !session.collectedParams[p]);

    if (stillMissing.length > 0) {
      // We are still missing parameters.
      const reply = aiResult.reply || `I need your ${stillMissing[0]} to proceed.`;
      session.history.push({ role: "assistant", content: reply }); // Store bot reply
      return { message: reply };
    }

    // 6. Execute Endpoint (All params collected)
    const result = await executeEndpoint(registryItem, session.collectedParams, authToken, baseUrl);

    // Reset Session
    session.activeIntent = null;
    session.collectedParams = {};

    // Format Response
    let finalMessage = "";
    if (result.success) {
      if (registryItem.responseType === 'link' || registryItem.responseType === 'url') {
        const url = result.data.url || result.data.resumeUrl;
        finalMessage = `✅ Done! Here is the link: <a href="${url}" target="_blank">Open Link</a>`;
      } else if (registryItem.responseType === 'list') {
        const listHtml = result.data.map(item => `<li>${item.name} ${item.verified ? '✅' : ''}</li>`).join('');
        finalMessage = `Here are your credentials:<ul>${listHtml}</ul>`;
      } else {
        finalMessage = "Action completed successfully.";
      }
    } else {
      finalMessage = "❌ Something went wrong executing that action.";
    }
    
    session.history.push({ role: "assistant", content: finalMessage }); // Store bot reply
    return { message: finalMessage };
  }

  // 7. No active intent, just return AI chat reply
  const reply = aiResult.reply || "I'm listening. How can I help?";
  session.history.push({ role: "assistant", content: reply }); // Store bot reply
  return { message: reply };
}

module.exports = { handleChat };
