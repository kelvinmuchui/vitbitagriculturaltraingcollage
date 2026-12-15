import { useEffect } from 'react';
import { SITE_URL, getSeoForLocation } from '../seoPages';
import { buildStructuredDataGraph, serializeJsonLd } from '../schemaBuilder';

interface SEOHeadProps {
  currentView: string;
  resourceSlug?: string | null;
}

export default function SEOHead({ currentView, resourceSlug }: SEOHeadProps) {
  useEffect(() => {
    const meta = getSeoForLocation(currentView, resourceSlug);
    const pageUrl = meta.path === '/' ? `${SITE_URL}/` : new URL(meta.path, SITE_URL).href;
    const pageImage = `${SITE_URL}/og-image.jpg`;

    // 1. Page Title
    document.title = meta.title;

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
    updateOrCreateMeta(
      'robots',
      meta.isNoIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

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

    // 5. Canonical & Hreflang Links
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

    updateOrCreateLink('canonical', pageUrl);
    updateOrCreateLink('alternate', pageUrl, 'en-KE');
    updateOrCreateLink('alternate', pageUrl, 'en');
    updateOrCreateLink('alternate', pageUrl, 'x-default');

    // 6. Unified @id-connected JSON-LD Schema Graph (skip on noindex admin routes)
    const legacySchemaScript = document.getElementById('dynamic-page-schema');
    legacySchemaScript?.remove();

    let schemaScript = document.getElementById('site-structured-data');
    if (meta.isNoIndex) {
      schemaScript?.remove();
      return;
    }

    const graph = buildStructuredDataGraph(currentView, resourceSlug);
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'site-structured-data';
      schemaScript.setAttribute('type', 'application/ld+json');
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = serializeJsonLd(graph);
  }, [currentView, resourceSlug]);

  return null;
}
