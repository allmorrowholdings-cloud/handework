import {locationGuides} from "../lib/location-guides";
import type { MetadataRoute } from "next";
import { serviceGuides } from "../lib/service-guides";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...locationGuides.map(x=>`/locations/${x.slug}`), ...serviceGuides.map(s=>`/services/${s.slug}`), "/how-it-works", "/safety", "/about", "/join/artisan", "/artisan/pro", "/shop", "/training", "/support"].map(path=>({url:"https://www.allmorrow.com/aWork"+path}));
}
