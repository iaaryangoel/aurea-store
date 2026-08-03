const { spawn } = require("child_process");
const path = require("path");

exports.runPrediction = () => {
  return new Promise((resolve, reject) => {
    const script = path.join(__dirname, "../ml/predict_pending.py");

    const python = spawn("python3", [script]);

    let output = "";
    let error = "";

    python.stdout.on("data", (data) => {
      output += data.toString();
    });

    python.stderr.on("data", (data) => {
      error += data.toString();
    });

    python.on("close", (code) => {
      if (code !== 0) {
        return reject(error);
      }

      resolve(output);
    });
  });
};
