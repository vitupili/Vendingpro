const {  connectMQTT,  getMQTTClient} =require('./mqttClient.js');
const { handleMachineStatus,} = require("./vendingStatusHandler.js");

const startMQTTService = () => {

  const client =
    connectMQTT();

  client.on("connect", () => {

    console.log(
      "Subscribing to vending machines..."
    );

    client.subscribe(
      "vending/+/status",
      {
        qos: 1,
      },
      (error) => {

        if (error) {

          console.error(
            "MQTT subscribe error:",
            error
          );

        } else {

          console.log(
            "Subscribed: vending/+/status"
          );
        }
      }
    );

    client.subscribe(
      "vending/+/heartbeat",
      {
        qos: 1,
      }
    );
  });

  client.on(
    "message",
    async (topic, message) => {

      try {

        await handleMachineStatus(
          topic,
          message
        );

      } catch (error) {

        console.error(
          "MQTT message processing error:",
          error
        );
      }
    }
  );
};
module.exports =  { startMQTTService, getMQTTClient };