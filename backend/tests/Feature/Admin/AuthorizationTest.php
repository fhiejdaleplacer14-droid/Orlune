<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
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
}
