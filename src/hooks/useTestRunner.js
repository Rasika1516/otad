import React, { useCallback } from "react";
import { useOcppSimulator } from "./useOcppSimulator";
import { useCpState } from "../context/CpContext";

// ✅ Import your scenario files
import scenario1 from "../data/scenario1";
import scenario2 from "../data/scenario2";
import scenario3 from "../data/scenario3";

export const useTestRunner = () => {
  const { sendOcppRequest, isConnected } = useOcppSimulator();
  const { actions } = useCpState();

  // ✅ Map scenario name → scenario file
  const scenarioMap = {
    scenario1,
    scenario2,
    scenario3,
  };

  const runScenario = useCallback(
    async (scenarioName, cpId) => {
      if (!isConnected) {
        actions.addLog(cpId, {
          direction: "ERROR",
          text: `Scenario failed: Not connected to CSMS.`,
        });
        return;
      }

      const scenario = scenarioMap[scenarioName];
      if (!scenario) {
        actions.addLog(cpId, {
          direction: "ERROR",
          text: `Scenario "${scenarioName}" not found.`,
        });
        return;
      }

      actions.addLog(cpId, {
        direction: "SYSTEM",
        text: `--- Starting Scenario: ${scenarioName} ---`,
      });

      let passed = true;
      let currentTransactionId = null;

      // Loop through each step in the scenario
      for (const step of scenario.steps) {
        try {
          actions.addLog(cpId, {
            direction: "SYSTEM",
            text: `Step: ${step.log}`,
          });
          console.log(`[TestRunner] Executing step: ${step.action}`);
          // If the step defines a custom execute() function, call it
          if (typeof step.execute === "function") {
            await step.execute(cpId);
            continue; // go to next step after execution
          }

          let requestPayload = { ...step.payload };

          if (
            (step.action === "StopTransaction" ||
              step.action === "MeterValues") &&
            currentTransactionId
          ) {
            requestPayload.transactionId = currentTransactionId;
            actions.addLog(cpId, {
              direction: "SYSTEM",
              text: `  -> Injecting Transaction ID: ${currentTransactionId}`,
            });
          }

          const conf = await sendOcppRequest(step.action, requestPayload);
          console.log("conf==>", conf);

          if (step.action === "StartTransaction") {
            currentTransactionId = conf.payload.transactionId;
            actions.addLog(cpId, {
              direction: "SYSTEM",
              text: `  -> Transaction Started. ID captured: ${currentTransactionId}`,
            });
          }

          if (
            conf.payload.status &&
            conf.payload.status.toLowerCase() === "rejected"
          ) {
            actions.addLog(cpId, {
              direction: "ERROR",
              text: `${step.action} REJECTED by CSMS. Stopping scenario.`,
            });
            passed = false;
            break;
          }
        } catch (error) {
          actions.addLog(cpId, {
            direction: "ERROR",
            text: `Scenario failed at ${step.action}: ${error.message}`,
          });
          passed = false;
          break;
        }
      }

      const resultText = passed ? "PASSED" : "FAILED";
      actions.addLog(cpId, {
        direction: "SYSTEM",
        text: `--- Scenario ${resultText}: ${scenarioName} ---`,
      });
    },
    [isConnected, sendOcppRequest, actions]
  );

  return {
    scenarios: Object.keys(scenarioMap), // ["scenario1", "scenario2", "scenario3"]
    runScenario,
    isRunnerReady: isConnected,
  };
};
