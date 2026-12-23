import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/about",
          "/features",
          "/how-it-works",
          "/campus-directory",
          "/contact",
        ],
        disallow: [
          "/design-system",
          "/login",
          "/register",
          "/admin",
          "/student",
          "/faculty",
          "/maintenance",
          "/api",
        ],
      },
    ],
  };
}
