import { origin } from "./site";
export default function robots() {
  return {
    rules: { user: "*", allow: "/" },
    sitemap: origin ? origin + "/sitemap.xml" : undefined,
  };
}
