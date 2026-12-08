<?php

namespace App\Http\Requests\Admin;

use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/** Date range for analytics reports, as calendar days in the reporting time zone. Defaults to the last 30 days. */
class AnalyticsRequest extends FormRequest
{
    public const DEFAULT_DAYS = 30;

    public const MAX_DAYS = 366;

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }
            [$from, $to] = $this->range();
            if ($from->diffInDays($to) + 1 > self::MAX_DAYS) {
                $validator->errors()->add('from', 'Choose a range of one year or less.');
            }
        }];
    }

    /** @return array{0: CarbonImmutable, 1: CarbonImmutable} First and last day, inclusive. */
    public function range(): array
    {
        $timezone = config('services.reporting.timezone');
        $today = CarbonImmutable::now($timezone)->startOfDay();

        $to = $this->input('to') ? CarbonImmutable::createFromFormat('Y-m-d', $this->input('to'), $timezone)->startOfDay() : $today;
        $from = $this->input('from')
            ? CarbonImmutable::createFromFormat('Y-m-d', $this->input('from'), $timezone)->startOfDay()
            : $to->subDays(self::DEFAULT_DAYS - 1);

        return [$from, $to];
    }
}
