import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/about',
          '/vision',
          '/contact',
          '/privacy-policy',
          '/terms-and-conditions',
          '/disclaimer',
          '/refund-policy',
        ],
        disallow: ['/api/', '/admin/', '/dashboard/', '/unauthorized'],
      },
    ],
    sitemap: 'https://aurasutra.org/sitemap.xml',
    host: 'https://aurasutra.org',
  };
}
