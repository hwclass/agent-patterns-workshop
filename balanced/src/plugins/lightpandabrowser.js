import { once } from "node:events";
import net from "node:net";
import { lightpanda } from "@lightpanda/browser";
import puppeteer from "puppeteer-core";

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function isPortOpen(host, port, timeoutMs = 400) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });

    const done = (value) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(value);
    };

    socket.setTimeout(timeoutMs);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

async function connectWithRetry(browserWSEndpoint, retries = 20, delayMs = 250) {
  let lastError;

  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      return await puppeteer.connect({ browserWSEndpoint });
    } catch (error) {
      lastError = error;
      await wait(delayMs);
    }
  }

  throw lastError ?? new Error("Failed to connect to Lightpanda");
}

export async function createLightpandaBrowserSearchTool() {
  const host = "127.0.0.1";
  const port = 9222;
  const browserWSEndpoint = `ws://${host}:${port}`;
  const hadExistingServer = await isPortOpen(host, port);

  const processRef = hadExistingServer
    ? null
    : await lightpanda.serve({
      host,
      port,
      obeyRobots: true,
    });

  const processExitPromise = processRef
    ? once(processRef, "exit").then(([code, signal]) => ({ code, signal }))
    : null;

  const browser = await connectWithRetry(browserWSEndpoint);

  return {
    id: "browser.search",

    async invoke({ query }) {
      const page = await browser.newPage();

      try {
        await page.goto(
          `https://wiby.me/?q=${encodeURIComponent(query)}`,
          { waitUntil: "domcontentloaded", timeout: 15000 }
        );

        const firstResult = await page.$eval("blockquote", (block) => {
          const link = block.querySelector("a");

          return {
            title: link?.textContent?.trim() ?? "Search result",
            url: link?.href ?? "",
            snippet: (block.textContent ?? "").trim(),
          };
        });

        if (!firstResult.url) {
          throw new Error("No search result URL found");
        }

        try {
          await page.goto(firstResult.url, {
            waitUntil: "domcontentloaded",
            timeout: 20000,
          });

          return await page.evaluate(() => ({
            title: document.title,
            url: location.href,
            extract: (document.body?.innerText ?? "").slice(0, 2500),
          }));
        } catch (error) {
          return {
            title: firstResult.title,
            url: firstResult.url,
            extract: firstResult.snippet.slice(0, 2500),
            note: `Failed to open result page: ${error.message}`,
          };
        }
      } finally {
        await page.close().catch(() => {});
      }
    },

    async stop() {
      browser.disconnect();

      if (!processRef || !processExitPromise) {
        return;
      }

      if (processRef.exitCode === null && processRef.signalCode === null) {
        processRef.kill("SIGTERM");
      }

      const exitedGracefully = await Promise.race([
        processExitPromise.then(() => true),
        wait(2000).then(() => false),
      ]);

      if (
        !exitedGracefully
        && processRef.exitCode === null
        && processRef.signalCode === null
      ) {
        processRef.kill("SIGKILL");
        await processExitPromise.catch(() => {});
      }
    },
  };
}
