// Home page WordPress article hydration.
(function initHomepageWordPressContent(windowObj, documentObj) {
  'use strict';

  const MAX_ARTICLES_PER_SECTION = 3;
  const MEDIA_VARIANTS = ['guide-media--one', 'guide-media--two', 'guide-media--three'];

  function stripHtml(rawHtml) {
    if (!rawHtml) {
      return '';
    }

    const parserHost = documentObj.createElement('div');
    parserHost.innerHTML = rawHtml;

    return (parserHost.textContent || parserHost.innerText || '').trim();
  }

  function normalizeEndpoint(rawEndpoint) {
    if (!rawEndpoint) {
      return '';
    }

    const endpoint = rawEndpoint.trim();
    if (!endpoint) {
      return '';
    }

    try {
      const url = new URL(endpoint, windowObj.location.href);
      if (!url.searchParams.has('status')) {
        url.searchParams.set('status', 'publish');
      }
      if (!url.searchParams.has('per_page')) {
        url.searchParams.set('per_page', String(MAX_ARTICLES_PER_SECTION));
      }

      return url.toString();
    } catch (_error) {
      return '';
    }
  }

  function normalizePosts(rawPosts) {
    if (!Array.isArray(rawPosts)) {
      return [];
    }

    return rawPosts
      .filter((post) => post && post.status === 'publish')
      .slice(0, MAX_ARTICLES_PER_SECTION)
      .map((post) => {
        const title = stripHtml(post.title && post.title.rendered);
        const excerpt = stripHtml(post.excerpt && post.excerpt.rendered);
        const link = typeof post.link === 'string' ? post.link.trim() : '';

        if (!title || !link) {
          return null;
        }

        return {
          title,
          excerpt: excerpt || 'Read more on HomeEstimateIQ.',
          link,
        };
      })
      .filter(Boolean);
  }

  async function fetchPublishedPosts(endpoint) {
    if (!endpoint) {
      return [];
    }

    try {
      const response = await windowObj.fetch(endpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return normalizePosts(data);
    } catch (_error) {
      return [];
    }
  }

  function renderArticleCards(gridElement, posts, options) {
    const { label, ctaLabel } = options;
    gridElement.innerHTML = '';

    posts.forEach((post, index) => {
      const mediaClass = MEDIA_VARIANTS[index % MEDIA_VARIANTS.length];

      const cardElement = documentObj.createElement('article');
      cardElement.className = 'guide-card';

      const mediaElement = documentObj.createElement('div');
      mediaElement.className = `guide-media ${mediaClass}`;

      const contentElement = documentObj.createElement('div');
      contentElement.className = 'guide-content';

      const labelElement = documentObj.createElement('p');
      labelElement.className = 'guide-label';
      labelElement.textContent = label;

      const titleElement = documentObj.createElement('h3');
      titleElement.textContent = post.title;

      const excerptElement = documentObj.createElement('p');
      excerptElement.textContent = post.excerpt;

      const linkElement = documentObj.createElement('a');
      linkElement.href = post.link;
      linkElement.target = '_blank';
      linkElement.rel = 'noopener noreferrer';
      linkElement.textContent = ctaLabel;

      contentElement.appendChild(labelElement);
      contentElement.appendChild(titleElement);
      contentElement.appendChild(excerptElement);
      contentElement.appendChild(linkElement);

      cardElement.appendChild(mediaElement);
      cardElement.appendChild(contentElement);
      gridElement.appendChild(cardElement);
    });
  }

  async function hydrateSection(sectionConfig) {
    const sectionElement = documentObj.getElementById(sectionConfig.sectionId);
    const gridElement = documentObj.getElementById(sectionConfig.gridId);

    if (!sectionElement || !gridElement) {
      return;
    }

    const endpoint = normalizeEndpoint(sectionElement.dataset.wpEndpoint || '');
    if (!endpoint) {
      sectionElement.hidden = true;
      gridElement.innerHTML = '';
      return;
    }

    const posts = await fetchPublishedPosts(endpoint);
    if (!posts.length) {
      sectionElement.hidden = true;
      gridElement.innerHTML = '';
      return;
    }

    renderArticleCards(gridElement, posts, {
      label: sectionConfig.label,
      ctaLabel: sectionConfig.ctaLabel,
    });
    sectionElement.hidden = false;
  }

  async function init() {
    const sections = [
      {
        sectionId: 'guides',
        gridId: 'featured-guides-grid',
        label: 'Guide',
        ctaLabel: 'Read guide',
      },
      {
        sectionId: 'blog',
        gridId: 'planning-insights-grid',
        label: 'Article',
        ctaLabel: 'Read article',
      },
    ];

    await Promise.all(sections.map(hydrateSection));
  }

  windowObj.addEventListener('DOMContentLoaded', init);
})(window, document);
