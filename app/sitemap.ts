import { origin } from "./site";
export default function sitemap() {
  return origin ? [{ url: origin }] : [];
}
