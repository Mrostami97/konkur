import type { NextFunction, Request, Response } from "express";
import { isIndexableApiAssetPath, noStoreByDefault } from "../src/common/no-store.middleware";

describe("noStoreByDefault middleware", () => {
  function runMiddleware(path: string, originalUrl = path) {
    const headers: Record<string, string> = {};
    const request = { path, originalUrl } as Request;
    const response = {
      setHeader(name: string, value: string) {
        headers[name.toLowerCase()] = value;
      },
    } as unknown as Response;
    const next = jest.fn() as NextFunction;
    noStoreByDefault(request, response, next);
    expect(next).toHaveBeenCalledTimes(1);
    return headers;
  }

  it("sets Cache-Control and X-Robots-Tag: noindex, nofollow on JSON and utility routes", () => {
    for (const route of [
      "/articles",
      "/articles/exam-1405-analysis",
      "/courses",
      "/programs",
      "/subjects",
      "/healthz",
      "/auth/session",
      "/r/campaign-code",
      "/resources/booklet-1405-computer-engineering-questions",
      "/media/not-a-sha256",
      "/resources/foo/content/extra",
    ]) {
      const headers = runMiddleware(route);
      expect(headers["cache-control"]).toBe("private, no-store");
      expect(headers["x-robots-tag"]).toBe("noindex, nofollow");
    }
  });

  it("omits X-Robots-Tag on indexable public media and hosted resource files", () => {
    const checksum = "a".repeat(64);
    for (const route of [
      `/media/${checksum}`,
      `/media/${checksum}/`,
      "/resources/booklet-1405-computer-engineering-questions/content",
      "/resources/booklet-1405-computer-engineering-questions/content/",
    ]) {
      expect(isIndexableApiAssetPath(route)).toBe(true);
      const headers = runMiddleware(route, `${route}?download=1`);
      expect(headers["cache-control"]).toBe("private, no-store");
      expect(headers["x-robots-tag"]).toBeUndefined();
      // Under NestJS `.forRoutes("*")`, Express collapses `request.path` to `"/"`
      // while preserving the real request target in `request.originalUrl`.
      const wildcardHeaders = runMiddleware("/", `${route}?download=1`);
      expect(wildcardHeaders["cache-control"]).toBe("private, no-store");
      expect(wildcardHeaders["x-robots-tag"]).toBeUndefined();
    }
  });
});
