import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

const baseUrl = (process.env.BASE_URL ?? "http://127.0.0.1:4180").replace(/\/$/, "");
const results = "test-results/maestro";
const preview = process.env.BASE_URL ? null : spawn(process.execPath, [
  "node_modules/wrangler/bin/wrangler.js", "dev", "--local", "--ip", "127.0.0.1", "--port", "4180",
], { stdio: "inherit" });

async function waitForPreview() {
  for (let attempt = 0; attempt < 45; attempt++) {
    if (preview?.exitCode != null) break;
    try {
      const response = await fetch(baseUrl, { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch {
      // Wrangler may still be starting.
    }
    await wait(500);
  }
  throw Error(`The static preview did not respond at ${baseUrl}. Run pnpm build first.`);
}

async function runFlow(profile, viewport, ...flows) {
  const args = [
    "test", "--platform", "web", "--headless", "--screen-size", viewport,
    "-e", `BASE_URL=${baseUrl}`, "--format", "junit", "--output", `${results}/${profile}.xml`,
    "--test-output-dir", `${results}/${profile}`, ...flows.map((flow) => `.maestro/${flow}.yaml`),
  ];

  await new Promise((resolve, reject) => {
    const command = spawn("maestro", args, { stdio: "inherit" });
    command.once("error", reject);
    command.once("exit", (code) => code === 0 ? resolve() : reject(Error(`Maestro ${profile} failed (${code}).`)));
  });
}

try {
  await mkdir(results, { recursive: true });
  await waitForPreview();
  await runFlow("mobile", "375x812", "responsive", "closing");
  await runFlow("tablet", "768x1024", "responsive", "closing");
  await runFlow("desktop", "1440x900", "desktop", "deep-links", "closing");
} finally {
  preview?.kill();
}
