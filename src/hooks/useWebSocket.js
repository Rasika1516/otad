// src/hooks/useWebSocket.js
import { useState, useEffect, useRef, useCallback } from "react";
import { handleGetConfiguration } from "../handlers/ocppHandler";

export const useWebSocket = (baseUrl, cpId, onMessageReceived) => {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);

  // 🔹 Send Result Helper (placed INSIDE hook)
  const sendResult = useCallback((messageId, payload) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      console.warn("WebSocket not open. Cannot send result.");
      return;
    }

    console.log("payload=========>>>>>>>", payload);
    const response = [3, messageId, payload];

    if (payload.status === "Rejected") {
      console.error(`❌ Rejected response: ${JSON.stringify(response)}`);
    } else {
      console.log(`📤 Sending result: ${JSON.stringify(response)}`);
    }

    wsRef.current.send(JSON.stringify(response));
  }, []);

  // 🔹 Connect WebSocket
  const connect = useCallback(() => {
    if (!baseUrl || !cpId) return;
    console.log("Connecting to:", baseUrl);

    const socketUrl = `${baseUrl}/${cpId}`;
    const ws = new WebSocket(socketUrl, ["ocpp1.6"]);

    ws.onopen = () => setIsConnected(true);
    ws.onclose = () => setIsConnected(false);
    ws.onerror = (e) => {
      console.error("WS Error:", e);
      setIsConnected(false);
    };

    ws.onmessage = async (event) => {
      try {
        const message = JSON.parse(event.data);
        const [messageType, messageId, action, payload] = message;
        console.log("📥 Received message:", message);

        if (messageType === 2) {
          console.log(`📥 Received ${action} from CSMS`);

          switch (action) {
            case "GetConfiguration":
              handleGetConfiguration(message, sendResult);
              break;
            case "ChangeConfiguration":
              //   handleChangeConfiguration(payload, sendResult);
              //   const responseayload = [3, messageId, { status }];
              //   ws.send(JSON.stringify(responseayload));
              //   console.log(
              //     `📤 Sent ChangeConfiguration.conf with status=${status}`
              //   );
              break;
            case "RemoteStartTransaction":
              // handleRemoteStartTransaction(messageId);
              break;
            case "RemoteStopTransaction":
              // handleRemoteStopTransaction(messageId);
              break;
            default:
              console.warn(`⚠️ Unsupported action received: ${action}`);
          }
        } else {
          console.log("📩 Non-Request message received:", message);
        }
      } catch (e) {
        console.error("Failed to parse incoming message:", event.data);
      }
    };

    wsRef.current = ws;
  }, [baseUrl, cpId, sendResult]); // include sendResult in deps

  // 🔹 Disconnect
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setIsConnected(false);
    }
  }, []);

  // 🔹 Auto connect/disconnect on mount
  useEffect(() => {
    if (!baseUrl || !cpId) {
      disconnect();
      return;
    }

    connect();
    return () => disconnect();
  }, [baseUrl, cpId, connect, disconnect]);

  // 🔹 Manual Send
  const sendMessage = useCallback((message) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(message);
      return true;
    }
    console.warn("WebSocket not open. Cannot send message.");
    return false;
  }, []);

  // ✅ Return all functions
  return { isConnected, sendMessage, sendResult };
};
