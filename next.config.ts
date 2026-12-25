import type { NextConfig } from "next";

export default {
  async headers() {
    return [{
      source: "/install.ps1",
      headers: [
        { key: "Content-Type", value: "text/plain; charset=utf-8" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    }];
  },
} satisfies NextConfig;
