<?php

namespace Tests\Feature\Admin;

use App\Models\AffiliateLink;
use App\Models\AffiliateProgram;
use App\Models\ContactMessage;
use App\Models\Merchant;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route as Router;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** The role matrix behind every admin route group. */
class AuthorizationTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, array{string, bool, bool}> */
    public static function roles(): array
    {
        return [
            'admin' => ['admin', true, true],
            'editor' => ['editor', true, false],
        ];
    }

    #[DataProvider('roles')]
    public function test_role_matrix(string $role, bool $canManageCatalog, bool $canManageAffiliates): void
    {
        $user = User::factory()->create(['role' => $role]);

        $this->assertSame($canManageCatalog, Gate::forUser($user)->allows('manage-catalog'));
        $this->assertSame($canManageAffiliates, Gate::forUser($user)->allows('manage-affiliates'));
    }

    public function test_guests_cannot_reach_admin_endpoints(): void
    {
        $this->getJson('/api/v1/admin/categories')->assertUnauthorized();
        $this->postJson('/api/v1/admin/brands', ['name' => 'Sneaky'])->assertUnauthorized();

        $this->assertDatabaseMissing('brands', ['name' => 'Sneaky']);
    }

    /**
     * Every admin route except sign-in needs a session, and every route except sign-out and "me"
     * sits behind exactly one role gate. Catches a new route added outside the protected groups.
     */
    public function test_every_admin_route_requires_sign_in_and_a_role_gate(): void
    {
        foreach ($this->adminRoutes() as $route) {
            $middleware = $route->gatherMiddleware();
            $name = $route->getName();

            if ($name === 'api.v1.admin.login') {
                continue;
            }

            $this->assertContains('auth:sanctum', $middleware, "{$name} is reachable without signing in.");

            if (in_array($name, ['api.v1.admin.logout', 'api.v1.admin.me'], true)) {
                continue;
            }

            $gates = array_values(array_filter($middleware, fn (string $item) => str_starts_with($item, 'can:')));
            $this->assertCount(1, $gates, "{$name} must sit behind exactly one role gate.");
        }
    }

    public function test_guests_get_401_on_every_admin_route(): void
    {
        foreach ($this->adminRoutes() as $route) {
            if ($route->getName() === 'api.v1.admin.login') {
                continue;
            }

            $this->json($route->methods()[0], $this->uriFor($route))->assertUnauthorized();
        }
    }

    public function test_editors_get_403_on_every_admin_only_route(): void
    {
        $editor = User::factory()->create(['role' => 'editor']);
        // Real records, so route binding finds them and the role gate is what answers.
        $ids = [
            'merchant' => Merchant::factory()->create()->id,
            'affiliate_program' => AffiliateProgram::factory()->create()->id,
            'affiliate_link' => AffiliateLink::factory()->create()->id,
            'product' => Product::factory()->create()->id,
            'contact_message' => ContactMessage::factory()->create()->id,
        ];
        $checked = 0;

        foreach ($this->adminRoutes() as $route) {
            $middleware = $route->gatherMiddleware();
            if (! array_intersect(['can:manage-site', 'can:manage-affiliates'], $middleware)) {
                continue;
            }

            $this->actingAs($editor)->json($route->methods()[0], $this->uriFor($route, $ids))->assertForbidden();
            $checked++;
        }

        $this->assertGreaterThan(10, $checked);
    }

    /** @param  array<string, int>  $ids */
    private function uriFor(Route $route, array $ids = []): string
    {
        $uri = $route->uri();
        foreach ($route->parameterNames() as $parameter) {
            $uri = str_replace("{{$parameter}}", (string) ($ids[$parameter] ?? 1), $uri);
        }

        return "/{$uri}";
    }

    /** @return list<Route> */
    private function adminRoutes(): array
    {
        return array_values(array_filter(
            Router::getRoutes()->getRoutes(),
            fn (Route $route) => str_starts_with($route->uri(), 'api/v1/admin'),
        ));
    }
}
