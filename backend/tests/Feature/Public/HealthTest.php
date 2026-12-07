<?php

namespace Tests\Feature\Public;

use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_health_endpoint_reports_ok_when_database_is_reachable(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertExactJson([
                'data' => [
                    'status' => 'ok',
                    'api_version' => 'v1',
                    'services' => ['database' => 'ok'],
                ],
            ]);
    }

    public function test_health_endpoint_reports_degraded_without_leaking_details_when_database_fails(): void
    {
        DB::shouldReceive('connection->getPdo')->andThrow(new \RuntimeException('secret connection string'));

        $response = $this->getJson('/api/v1/health')
            ->assertStatus(503)
            ->assertJsonPath('data.status', 'degraded')
            ->assertJsonPath('data.services.database', 'unavailable');

        $this->assertStringNotContainsString('secret', $response->getContent());
    }

    public function test_unknown_api_routes_return_json_404(): void
    {
        $this->getJson('/api/v1/does-not-exist')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }

    public function test_cors_allows_the_configured_frontend_origin_only(): void
    {
        $this->withHeaders(['Origin' => 'http://localhost:3000'])
            ->getJson('/api/v1/health')
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');

        // With a single allowed origin Laravel always sends that fixed value;
        // the browser blocks the mismatch. What matters is a foreign origin is never echoed.
        $foreign = $this->withHeaders(['Origin' => 'https://evil.example'])
            ->getJson('/api/v1/health');

        $this->assertNotSame('https://evil.example', $foreign->headers->get('Access-Control-Allow-Origin'));
        $this->assertNotSame('*', $foreign->headers->get('Access-Control-Allow-Origin'));
    }
}
