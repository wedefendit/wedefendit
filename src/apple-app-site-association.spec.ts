import { readFile } from "fs/promises";
import path from "path";
import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

const AASA_ROUTE_PATH = "/.well-known/apple-app-site-association";
const AASA_FILE_PATH = path.join(
  process.cwd(),
  "public",
  ".well-known",
  "apple-app-site-association",
);
const EXPECTED_APP_ID = "FT88D872PR.com.wedefendit.DISPatch";
const CONTENT_TYPE_HEADER = "Content-Type";
const JSON_CONTENT_TYPE = "application/json";
const SITE_WIDE_HEADER_SOURCE = "/:path*";
const UTF8_ENCODING = "utf8";

describe("apple-app-site-association", () => {
  it("ships the expected static webcredentials JSON payload", async () => {
    const raw = await readFile(AASA_FILE_PATH, UTF8_ENCODING);
    const parsed: unknown = JSON.parse(raw);

    expect(parsed).toEqual({
      webcredentials: {
        apps: [EXPECTED_APP_ID],
      },
    });
  });

  it("configures application/json Content-Type alongside site security headers", async () => {
    const loadHeaders = nextConfig.headers;
    expect(loadHeaders).toBeDefined();
    if (!loadHeaders) return;
    const rules = await loadHeaders();

    const siteWideRule = rules.find(
      (rule) => rule.source === SITE_WIDE_HEADER_SOURCE,
    );
    expect(siteWideRule).toBeDefined();

    const aasaRule = rules.find((rule) => rule.source === AASA_ROUTE_PATH);
    expect(aasaRule).toBeDefined();
    expect(aasaRule?.headers).toContainEqual({
      key: CONTENT_TYPE_HEADER,
      value: JSON_CONTENT_TYPE,
    });
  });
});
