// src/data/scenario2.js
import axios from "axios";

const scenario2 = {
  name: "Scenario 2: CSMS-Initiated GetConfiguration Flow",

  steps: [
    // {
    //   action: "StatusNotification",
    //   payload: { connectorId: 1, status: "Available", errorCode: "NoError" },
    //   log: "Set Connector 1 Available",
    // },
    // {
    //   action: "Heartbeat",
    //   payload: {},
    //   log: "Sending manual Heartbeat to check for immediate CSMS acknowledgment.",
    // },
    {
      action: "GetConfiguration",
      log: "Trigger GetConfiguration via CSMS → CP WebSocket",
      async execute(cpId) {
        try {
          await new Promise((res) => setTimeout(res, 1000)); // <--- add here
          const CSMS_API_BASE_URL = "http://localhost:3000/adminApi/chargers";
          const url = `${CSMS_API_BASE_URL}/${cpId}/get-configuration`;
          console.log(`[Scenario2] 🔸 Calling ${url}`);
          const apiResponse = await axios.post(url, {
            key: "HeartbeatInterval",
          });
          console.log(`[Scenario2] ✅ Response:`, apiResponse.data);
        } catch (err) {
          console.error(
            `[Scenario2 ❌] Failed to trigger GetConfiguration:`,
            err.message
          );
        }
      },
    },
  ],
};

export default scenario2;
