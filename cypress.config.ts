import { defineConfig } from "cypress";

export default defineConfig({
  reporter: "spec",
  retries: 1,
  e2e: {
    baseUrl: "https://dummyjson.com",
    specPattern: "cypress/e2e/**/*.cy.ts",
    supportFile: "cypress/support/e2e.ts",
    video: false,
  },
});
