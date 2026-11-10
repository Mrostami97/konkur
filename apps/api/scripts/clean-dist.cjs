// Empties dist before a build, as `nest build` (deleteOutDir) used to: a file removed from src must not linger in the image.
require("node:fs").rmSync(require("node:path").join(__dirname, "..", "dist"), { recursive: true, force: true });
