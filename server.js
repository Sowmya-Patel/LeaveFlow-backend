const { fork } = require("child_process");
const path = require("path");

function runService(scriptName, label) {
  const child = fork(path.join(__dirname, scriptName), [], {
    stdio: "inherit",
  });

  child.on("exit", (code, signal) => {
    const reason = signal ? `signal ${signal}` : `code ${code}`;
    console.error(`${label} exited with ${reason}`);
  });

  return child;
}

const services = [
  { script: "auth.js", label: "auth-service" },
  { script: "leave.js", label: "leave-service" },
];

const children = services.map((s) => runService(s.script, s.label));

function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down services...`);
  for (const child of children) {
    if (!child.killed) {
      child.kill("SIGTERM");
    }
  }
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

