import { updateDriverLocationService } from "./src/services/drivers.services";

async function run() {
  const driver_id = "4f9e2be2-e9bc-49d8-b5a0-cbaa8efd49bb";
  const latitude = 20.69986963874733;
  const longitude = 105.0763685338187;

  try {
    const res = await updateDriverLocationService(driver_id, {
      driver_id,
      latitude,
      longitude,
    });
    console.log("Success:", res);
  } catch (e) {
    console.error("Error:", e);
  }
}

run();
