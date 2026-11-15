import { Railway } from "@railway/cli";

export const railway = new Railway()
  .project("workshop-app")
  .environment("production")
  .service("vira-intelligence", {
    source: {
      type: "github",
      repo: "Badbunny94/Vira-Intelligence-",
      branch: "main",
    },
    variables: {
      NODE_ENV: "production",
      PORT: "8080",
    },
    build: {
      builder: "NIXPACKS",
      buildCommand: "npm ci && npm run build",
      startCommand: "node dist/api/server.js",
      nixpacksConfigPath: "nixpacks.toml",
    },
    healthcheck: {
      path: "/health",
      method: "GET",
      timeout: 10,
    },
  });