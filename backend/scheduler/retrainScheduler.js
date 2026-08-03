const cron = require("node-cron");
const { spawn } = require("child_process");
const path = require("path");

function runPython(scriptName) {
  return new Promise((resolve, reject) => {
    const script = path.join(__dirname, "../ml", scriptName);

    const python = spawn("python3", [script]);

    let error = "";

    python.stdout.on("data", (data) => {
      console.log(data.toString());
    });

    python.stderr.on("data", (data) => {
      error += data.toString();
    });

    python.on("close", (code) => {
      if (code !== 0) {
        return reject(error);
      }

      resolve();
    });
  });
}

cron.schedule("0 2 * * 0", async () => {
  // cron.schedule("* * * * *", async () => {
  console.log("==================================");
  console.log("Weekly ML Retraining Started...");
  console.log("==================================");

  try {
    await runPython("export_dataset.py");

    await runPython("train_model.py");

    console.log("Model retrained successfully.");
  } catch (err) {
    console.error("Retraining failed");
    console.error(err);
  }
});

console.log("Weekly ML Scheduler Started.");
