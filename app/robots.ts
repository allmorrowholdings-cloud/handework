import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {rules:{userAgent:"*", allow:["/aWork/", "/aWork/artisan/pro$"], disallow:["/aWork/admin", "/aWork/auth/", "/aWork/artisan/", "/aWork/bookings/", "/aWork/bookings$", "/aWork/my-jobs", "/aWork/wallet", "/aWork/dashboard", "/aWork/messages", "/aWork/notifications", "/aWork/settings", "/aWork/saved", "/aWork/calendar", "/aWork/disputes", "/aWork/referrals"]}, sitemap:"https://www.allmorrow.com/aWork/sitemap.xml"};
}
