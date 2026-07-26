import { describe, it, expect } from "vitest";
import { createLocalStorage } from "@/lib/storage/local.storage";
import { mkdtemp, rm } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

describe("Local Storage", () => {
  it("stores and retrieves files", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "exampilot-test-"));
    const storage = createLocalStorage(tempDir);

    const data = Buffer.from("hello world");
    const meta = await storage.put({
      key: "test/file.txt",
      data,
      contentType: "text/plain",
    });

    expect(meta.key).toBe("test/file.txt");
    expect(meta.sizeBytes).toBe(11);

    const retrieved = await storage.get("test/file.txt");
    expect(retrieved.toString()).toBe("hello world");

    expect(await storage.exists("test/file.txt")).toBe(true);

    await storage.delete("test/file.txt");
    expect(await storage.exists("test/file.txt")).toBe(false);

    await rm(tempDir, { recursive: true, force: true });
  });

  it("generates signed URLs", async () => {
    const storage = createLocalStorage(".storage-test");
    const url = await storage.getSignedUrl("test/key");
    expect(url).toContain("/api/storage/local/");
  });
});
