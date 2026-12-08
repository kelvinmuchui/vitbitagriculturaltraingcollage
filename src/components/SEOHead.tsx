import { useEffect } from 'react';
import { SEO_PAGES, SITE_URL } from '../seoPages';

interface SEOHeadProps {
  currentView: string;
}

export default function SEOHead({ currentView }: SEOHeadProps) {
  useEffect(() => {
    const meta = SEO_PAGES[currentView] || SEO_PAGES.home;
    const pageUrl = new URL(meta.path, SITE_URL).href;
    const pageImage = `${SITE_URL}/og-image.jpg`;

    // 1. Page Title
    document.title = meta.title;

    // Helper for meta tags
    const updateOrCreateMeta = (name: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let tag = document.querySelector(selector);
      if (tag) {
        tag.setAttribute('content', content);
      } else {
        tag = document.createElement('meta');
        tag.setAttribute(isProperty ? 'property' : 'name', name);
        tag.setAttribute('content', content);
        document.head.appendChild(tag);
      }
    };

    // 2. Standard Meta Tags
    updateOrCreateMeta('description', meta.description);
    updateOrCreateMeta('keywords', meta.keywords);
    updateOrCreateMeta('author', 'VIBIT Agricultural Training College');
    updateOrCreateMeta('robots', meta.isNoIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

    // 3. Open Graph Tags
    updateOrCreateMeta('og:title', meta.title, true);
    updateOrCreateMeta('og:description', meta.description, true);
    updateOrCreateMeta('og:url', pageUrl, true);
    updateOrCreateMeta('og:type', meta.ogType, true);
    updateOrCreateMeta('og:site_name', 'VIBIT Agricultural Training College', true);
    updateOrCreateMeta('og:image', pageImage, true);
    updateOrCreateMeta('og:locale', 'en_KE', true);

    // 4. Twitter Tags
    updateOrCreateMeta('twitter:card', 'summary_large_image');
    updateOrCreateMeta('twitter:title', meta.title);
    updateOrCreateMeta('twitter:description', meta.description);
    updateOrCreateMeta('twitter:image', pageImage);
    updateOrCreateMeta('twitter:url', pageUrl);

    // 5. Canonical Link & Alternate Hreflang Tags
    const updateOrCreateLink = (rel: string, href: string, hreflang?: string) => {
      const selector = hreflang 
        ? `link[rel="${rel}"][hreflang="${hreflang}"]` 
        : `link[rel="${rel}"]`;
      let linkTag = document.querySelector(selector);
      if (linkTag) {
        linkTag.setAttribute('href', href);
      } else {
        linkTag = document.createElement('link');
        linkTag.setAttribute('rel', rel);
        if (hreflang) {
          linkTag.setAttribute('hreflang', hreflang);
        }
        linkTag.setAttribute('href', href);
        document.head.appendChild(linkTag);
      }
    };

    // Set Primary Canonical URL
    updateOrCreateLink('canonical', pageUrl);

    // Set International & Regional Hreflang Canonical References
    updateOrCreateLink('alternate', pageUrl, 'en-KE');
    updateOrCreateLink('alternate', pageUrl, 'en');
    updateOrCreateLink('alternate', pageUrl, 'x-default');

    // Breadcrumbs are route-specific; the homepage has no breadcrumb.
    const existingSchemaScript = document.getElementById('dynamic-page-schema');
    if (!meta.breadcrumbName) {
      existingSchemaScript?.remove();
      return;
    }

    const breadcrumb = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": `${SITE_URL}/`
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": meta.breadcrumbName,
          "item": pageUrl
        }
      ]
    };

    let schemaScript = existingSchemaScript;
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'dynamic-page-schema';
      schemaScript.setAttribute('type', 'application/ld+json');
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify(breadcrumb)
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');

  }, [currentView]);

  return null;
}

