 const mqttConfig = {
  host: process.env.MQTT_HOST || "wss://f73a24cbd3ba44d5a47467d8752cc081.s1.eu.hivemq.cloud:8884/mqtt",

  username: process.env.MQTT_USERNAME || "test",

  password: process.env.MQTT_PASSWORD || "Test123456",

  reconnectPeriod: 5000,

  connectTimeout: 10000,
};
module.exports = mqttConfig;