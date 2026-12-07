module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  setupFiles: ["<rootDir>/test/setup-env.cjs"],
  rootDir: ".",
  testRegex: "[\\\\/]test[\\\\/].*\\.spec\\.ts$",
  testPathIgnorePatterns: ["\\.e2e-spec\\.ts$"],
};
