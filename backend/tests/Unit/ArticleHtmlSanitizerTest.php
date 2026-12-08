<?php

namespace Tests\Unit;

use App\Support\ArticleHtmlSanitizer;
use PHPUnit\Framework\TestCase;

class ArticleHtmlSanitizerTest extends TestCase
{
    private function clean(string $html): string
    {
        return (new ArticleHtmlSanitizer)->clean($html);
    }

    public function test_editor_formatting_is_kept(): void
    {
        $html = '<h2>How to wear it</h2><p>A <strong>linen</strong> shirt, <em>untucked</em>.</p><ul><li><p>Cream</p></li></ul><blockquote><p>Less is more.</p></blockquote><hr>';

        $clean = $this->clean($html);

        foreach (['<h2>How to wear it</h2>', '<strong>linen</strong>', '<em>untucked</em>', '<li><p>Cream</p></li>', '<blockquote>', '<hr'] as $kept) {
            $this->assertStringContainsString($kept, $clean);
        }
    }

    public function test_scripts_styles_and_event_handlers_are_removed(): void
    {
        $clean = $this->clean('<p onclick="steal()" style="color:red" class="x">Hi</p><script>alert(1)</script><iframe src="https://evil.test"></iframe>');

        $this->assertSame('<p>Hi</p>', $clean);
    }

    public function test_javascript_links_lose_their_address_and_safe_links_get_noopener(): void
    {
        $clean = $this->clean('<p><a href="javascript:alert(1)">bad</a> <a href="https://www.amazon.com/dp/B0">good</a> <a href="/products/linen-shirt">inside</a></p>');

        $this->assertStringNotContainsString('javascript:', $clean);
        $this->assertStringContainsString('<a href="https://www.amazon.com/dp/B0" rel="noopener">good</a>', $clean);
        $this->assertStringContainsString('<a href="/products/linen-shirt" rel="noopener">inside</a>', $clean);
    }

    public function test_only_cloudinary_images_are_kept(): void
    {
        $clean = $this->clean('<img src="https://res.cloudinary.com/demo/image/upload/a.jpg" alt="Look"><img src="https://tracker.test/pixel.gif" alt="x">');

        $this->assertStringContainsString('src="https://res.cloudinary.com/demo/image/upload/a.jpg"', $clean);
        $this->assertStringContainsString('alt="Look"', $clean);
        $this->assertStringNotContainsString('tracker.test', $clean);
    }
}
