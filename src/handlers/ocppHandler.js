const configurationStore = {
  AuthorizeRemoteTxRequests: { value: "true", readonly: false },
  HeartbeatInterval: { value: "60", readonly: false },
  LocalPreAuthorize: { value: "false", readonly: true },
  GetConfigurationMaxKeys: { value: "10", readonly: true },
};

/**
 * Handle GetConfiguration.req logic
 * @param {Array} message - OCPP message frame [type, messageId, action, payload]
 * @param {Function} sendResult - Function to send the OCPP response
 */
export async function handleGetConfiguration(message, sendResult) {
  console.log("handleGetConfiguration called with message:", message);
  const [messageType, messageId, action, payload = {}] = message;

  // Normalize payload.key into an array
  let requestedKeys = [];
  if (payload.key === undefined || payload.key === null) {
    requestedKeys = [];
  } else if (Array.isArray(payload.key)) {
    requestedKeys = payload.key;
  } else if (typeof payload.key === "object" && payload.key.key) {
    requestedKeys = [payload.key.key];
  } else if (typeof payload.key === "string") {
    requestedKeys = [payload.key];
  }

  const configurationKey = [];
  const unknownKey = [];

  // ✅ If no keys requested → send all available keys
  if (requestedKeys.length === 0) {
    for (const [key, { value, readonly }] of Object.entries(
      configurationStore
    )) {
      configurationKey.push({ key, readonly, value });
    }

    const response = { configurationKey };
    console.log("[GetConfiguration] ➜ Sending all keys:", response);
    await sendResult(messageId, response);
    return;
  }

  // ✅ If specific keys requested → filter them
  for (const key of requestedKeys) {
    if (configurationStore.hasOwnProperty(key)) {
      const { value, readonly } = configurationStore[key];
      configurationKey.push({ key, readonly, value });
    } else {
      unknownKey.push(key);
    }
  }

  const response = {};
  if (configurationKey.length > 0) response.configurationKey = configurationKey;
  if (unknownKey.length > 0) response.unknownKey = unknownKey;

  console.log("[GetConfiguration] ➜ Sending filtered response:", response);
  await sendResult(messageId, response);
}
