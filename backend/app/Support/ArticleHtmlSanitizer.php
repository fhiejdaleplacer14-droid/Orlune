<?php

namespace App\Support;

use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

/**
 * Cleans article HTML from the admin editor before it is stored. The public site renders article
 * HTML as-is, so this allowlist is the only thing standing between the editor and visitors' browsers.
 *
 * Kept: headings, paragraphs, lists, quotes, emphasis, links, rules, and images hosted on Cloudinary.
 * Removed: scripts, styles, event handlers, iframes, forms, classes, ids and any other attribute.
 */
class ArticleHtmlSanitizer
{
    public const MAX_LENGTH = 200_000;

    private const TEXT_ELEMENTS = ['p', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'blockquote', 'br', 'hr'];

    private HtmlSanitizer $sanitizer;

    public function __construct()
    {
        $config = (new HtmlSanitizerConfig)
            ->allowElement('a', ['href', 'title'])
            ->allowElement('img', ['src', 'alt', 'title', 'width', 'height'])
            ->allowLinkSchemes(['https', 'http', 'mailto'])
            ->allowRelativeLinks()
            ->allowMediaSchemes(['https'])
            ->allowMediaHosts(['res.cloudinary.com'])
            // Links in articles open in the same tab; `noopener` costs nothing and guards older browsers.
            ->forceAttribute('a', 'rel', 'noopener')
            ->withMaxInputLength(self::MAX_LENGTH);

        foreach (self::TEXT_ELEMENTS as $element) {
            $config = $config->allowElement($element);
        }

        $this->sanitizer = new HtmlSanitizer($config);
    }

    public function clean(string $html): string
    {
        return trim($this->sanitizer->sanitize($html));
    }
}
