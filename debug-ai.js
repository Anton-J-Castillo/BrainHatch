try {
  const path = require.resolve("ai/react");
  console.log("Resolved ai/react:", path);
} catch (e) {
  console.error("Failed to resolve ai/react:", e.message);
}

try {
  const meta = require("ai/package.json");
  console.log("AI Version:", meta.version);
} catch (e) {
  console.error("Failed to read ai package.json:", e.message);
}
