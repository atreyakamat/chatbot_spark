const axios = require("axios");

async function executeEndpoint(endpointConfig, params, authToken, baseUrl) {
  const config = {
    method: endpointConfig.method,
    url: `${baseUrl}${endpointConfig.endpoint}`,
    headers: { Authorization: `Bearer ${authToken}` }
  };

  if (endpointConfig.method === "POST") {
    config.data = params;
  } else {
    // For GET requests, we might want to pass params as query strings if needed
    config.params = params;
  }

  try {
    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    console.error(`Execution Error [${endpointConfig.id}]:`, error.message);
    return { success: false, error: error.message };
  }
}

module.exports = { executeEndpoint };
