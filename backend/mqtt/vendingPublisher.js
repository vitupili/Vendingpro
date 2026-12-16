import { getMQTTClient } from "./mqttClient.js";

export const publishToMachine = (
  machineId,
  payload
) => {

  return new Promise((resolve, reject) => {

    const client =
      getMQTTClient();

    const topic =
      `vending/${machineId}/command`;

    const message =
      JSON.stringify(payload);

    client.publish(
      topic,
      message,
      {
        qos: 1,
        retain: false,
      },
      (error) => {

        if (error) {

          console.error(
            "MQTT publish error:",
            error
          );

          reject(error);

          return;
        }

        console.log(
          `MQTT command sent to ${machineId}`
        );

        console.log(message);

        resolve();
      }
    );
  });
};