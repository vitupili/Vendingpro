const mqtt = require("mqtt");
const mqttConfig = require("../config/mqtt.js");

let client = null;

const connectMQTT = () => {
  // Already connected / connecting
  if (client) {
    return client;
  }

  console.log("Connecting MQTT:", mqttConfig.host);

  client = mqtt.connect(mqttConfig.host, {
    username: mqttConfig.username || undefined,
    password: mqttConfig.password || undefined,
    reconnectPeriod: mqttConfig.reconnectPeriod,
    connectTimeout: mqttConfig.connectTimeout,
    clean: true,
  });

  client.on("connect", () => {
    console.log("✅ MQTT connected successfully");
  });

  client.on("reconnect", () => {
    console.log("🔄 MQTT reconnecting...");
  });

  client.on("error", (error) => {
    console.error("❌ MQTT error:", error.message);
  });

  client.on("offline", () => {
    console.log("⚠️ MQTT offline");
  });

  client.on("close", () => {
    console.log("🔌 MQTT connection closed");
  });

  return client;
};

const getMQTTClient = () => {
  if (!client) {
    return connectMQTT();
  }

  return client;
};

module.exports = {
  connectMQTT,
  getMQTTClient,
};