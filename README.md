# nami

Windows port manager marketing site and browser simulation. Requires Node 22+ and pnpm 10.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. For production set SITE_URL to the canonical origin without a trailing slash before building. VERCEL_PROJECT_PRODUCTION_URL is the fallback. Until configured, the sitemap has no entries and social image metadata is omitted.

```sh
pnpm lint
pnpm typecheck
pnpm build
node test.mjs
pnpm start
```

The Playwright check uses installed Microsoft Edge and intercepts requests to load the production files offline. Set TEST_URL to exercise a running server instead.

GitHub stars are fetched server-side with hourly revalidation and a GitHub link fallback. No installer was supplied. Download controls lead to the release status. See DESIGN.md for artwork and theme details.

