


const Order= require("../models/Order");
const Machine= require("../models/Machine");

 const handleMachineStatus = async (
  topic,
  message
) => {

  try {

    const data =
      JSON.parse(message.toString());

    console.log(
      "ESP32 STATUS:",
      data
    );

    const machineId =
      data.machineId;

    if (!machineId) {

      console.warn(
        "Missing machineId"
      );

      return;
    }

    // =========================================
    // MACHINE ONLINE
    // =========================================

    if (
      data.type ===
      "MACHINE_ONLINE"
    ) {

      await Machine.findOneAndUpdate(
        { machineId },

        {
          status: "Active",

          ip: data.ip || "",

          lastHeartbeat:
            new Date(),
        }
      );

      return;
    }

    // =========================================
    // HEARTBEAT
    // =========================================

    if (
      data.type ===
      "HEARTBEAT"
    ) {

      await Machine.findOneAndUpdate(
        { machineId },

        {
          status: "Active",

          ip: data.ip || "",

          lastHeartbeat:
            new Date(),
        }
      );

      return;
    }

    // =========================================
    // DISPENSE STATUS
    // =========================================

    if (
      data.type ===
      "DISPENSE_STATUS"
    ) {

      await updateDispenseStatus(
        data
      );

      return;
    }

    // =========================================
    // TEMPERATURE
    // =========================================

    if (
      data.type ===
      "TEMPERATURE"
    ) {

      console.log(
        `Machine ${machineId} temperature: ${data.temperature}°C`
      );

      // You can save this to Machine
      // or a separate telemetry collection.

      return;
    }

    // =========================================
    // DOOR
    // =========================================

    if (
      data.type ===
      "DOOR_STATUS"
    ) {

      console.log(
        `Machine ${machineId} door: ${data.status}`
      );

      return;
    }

  } catch (error) {

    console.error(
      "Machine status error:",
      error
    );
  }
};


// =================================================
// UPDATE ORDER DISPENSE STATUS
// =================================================

const updateDispenseStatus = async (
  data
) => {

  const {
    orderId,
    productId,
    status,
    dispenseError,
  } = data;

  if (!orderId) {
    return;
  }

  const order =
    await Order.findOne({
      orderId,
    });

  if (!order) {

    console.warn(
      "Order not found:",
      orderId
    );

    return;
  }

  // -----------------------------------------
  // Update individual product
  // -----------------------------------------

  if (productId) {

    const item =
      order.products.find(
        p =>
          p.productId?.toString() ===
          productId.toString()
      );

    if (item) {

      item.dispenseStatus =
        status;

      if (dispenseError) {

        item.dispenseError =
          dispenseError;
      }
    }
  }

  // -----------------------------------------
  // Recalculate order status
  // -----------------------------------------

  const statuses =
    order.products.map(
      p => p.dispenseStatus
    );

  if (
    statuses.length > 0 &&
    statuses.every(
      s => s === "SUCCESS"
    )
  ) {

    order.dispenseStatus =
      "SUCCESS";

    order.dispensedAt =
      new Date();

  } else if (
    statuses.some(
      s => s === "FAILED"
    )
  ) {

    order.dispenseStatus =
      "FAILED";

  } else if (
    statuses.some(
      s => s === "DISPENSING"
    )
  ) {

    order.dispenseStatus =
      "DISPENSING";

  } else {

    order.dispenseStatus =
      "WAITING";
  }

  await order.save();

  console.log(
    `Order ${orderId} updated: ${order.dispenseStatus}`
  );
};
module.exports = { handleMachineStatus };