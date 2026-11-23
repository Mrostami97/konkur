import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { finished } from "node:stream/promises";

export async function checkGateway(mode, domain, path = "/", options = {}) {
  if (!["api", "web", "tls", "redirect"].includes(mode) || !domain || !path.startsWith("/")) {
    throw new Error("Expected a gateway check mode, domain and absolute request path.");
  }

  const redirect = mode === "redirect";
  const request = redirect ? httpRequest : httpsRequest;
  const response = await new Promise((resolve, reject) => {
    const outgoing = request({
      hostname: "127.0.0.1",
      port: options.port ?? (redirect ? 80 : 443),
      path: mode === "api" ? "/api/healthz" : path,
      headers: { host: domain },
      servername: domain,
      // The first checks allow the bootstrap certificate while Certbot runs.
      // The separate final TLS check always verifies trust and hostname.
      rejectUnauthorized: mode === "tls",
      ca: options.ca,
      agent: false,
      signal: AbortSignal.timeout(options.timeout ?? 4000),
    }, resolve);
    outgoing.once("error", reject);
    outgoing.end();
  });

  try {
    const expectedStatus = redirect ? 308 : 200;
    if (response.statusCode !== expectedStatus) {
      throw new Error(`Expected HTTP ${expectedStatus}, received ${response.statusCode}.`);
    }
    if (redirect && response.headers.location !== `https://${domain}${path}`) {
      throw new Error("HTTP redirect does not point to the canonical HTTPS URL.");
    }
    if (mode === "api") {
      let body = "";
      response.setEncoding("utf8");
      for await (const chunk of response) {
        body += chunk;
        if (body.length > 65_536) throw new Error("API health response is too large.");
      }
      if (JSON.parse(body)?.status !== "ok") {
        throw new Error("API health response does not report status ok.");
      }
    } else if (!redirect) {
      // Cache warming must let the app finish sending a streamed page.
      const drained = finished(response, { cleanup: true });
      response.resume();
      await drained;
    }
  } finally {
    response.destroy();
  }
}

if (import.meta.main) {
  const [mode, domain, path] = process.argv.slice(2);
  try {
    await checkGateway(mode, domain, path);
  } catch (error) {
    console.error(`Gateway check failed: ${error.message}`);
    process.exitCode = 1;
  }
}
