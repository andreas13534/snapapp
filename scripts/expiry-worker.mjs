const appUrl = process.env.APP_URL || "http://localhost:3000";
const cronSecret = process.env.CRON_SECRET;

if (!cronSecret) {
  console.error("Missing CRON_SECRET for expiry worker.");
  process.exit(1);
}

async function runPurge() {
  const response = await fetch(`${appUrl}/api/jobs/purge-expired`, {
    method: "POST",
    headers: {
      "x-cron-secret": cronSecret,
    },
  });

  const body = await response.text();
  const now = new Date().toISOString();
  if (!response.ok) {
    console.error(`[${now}] Purge failed: ${response.status} ${body}`);
    return;
  }

  console.log(`[${now}] Purge success: ${body}`);
}

runPurge();
setInterval(runPurge, 1_000);

