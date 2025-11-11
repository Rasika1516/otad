// src/data/scenario1.js
const scenario1 = {
  name: "scenario1",
  steps: [
    // {
    //   action: "StatusNotification",
    //   payload: { connectorId: 1, status: "Available", errorCode: "NoError" },
    //   log: "Set Connector 1 Available",
    // },
    {
      action: "Heartbeat",
      payload: {},
      log: "Sending manual Heartbeat to check for immediate CSMS acknowledgment.",
    },
    {
      action: "Authorize",
      payload: { idTag: "TEST1234" },
      log: "Authorize User",
    },
    {
      action: "StartTransaction",
      payload: {
        connectorId: 1,
        idTag: "TEST1234",
        meterStart: 100,
        timestamp: new Date().toISOString(),
      },
      log: "Start Transaction",
    },
    {
      action: "MeterValues",
      payload: {
        connectorId: 1,
        meterValue: [
          {
            timestamp: new Date().toISOString(),
            sampledValues: [{ value: "125" }],
          },
        ],
      },
      log: "MeterValues",
    },
    {
      action: "StopTransaction",
      payload: {
        meterStop: 200,
        idTag: "TEST1234",
        timestamp: new Date().toISOString(),
      },
      log: "Stop Transaction",
    },
  ],
};

export default scenario1;
