<?php

namespace App\Jobs;

use App\Services\Tracking\Ga4MeasurementProtocolService;
use App\Services\Tracking\MetaCapiService;
use App\Services\Tracking\TrackingConfig;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class SendServerTrackingEventJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    /**
     * @param  array<string, mixed>  $eventData
     */
    public function __construct(public readonly array $eventData)
    {
    }

    /**
     * Dispatch using the configured strategy (`after_response` by default for cPanel reliability).
     *
     * @param  array<string, mixed>  $eventData
     */
    public static function dispatchAccordingToConfig(array $eventData): void
    {
        $config = app(TrackingConfig::class);
        $mode = $config->getCapiDispatchMode();

        if ($mode === 'queue') {
            self::dispatch($eventData);
            return;
        }

        if ($mode === 'sync') {
            self::dispatchSync($eventData);
            return;
        }

        self::dispatchAfterResponse($eventData);
    }

    public function handle(
        MetaCapiService $metaCapi,
        Ga4MeasurementProtocolService $ga4Mp,
    ): void {
        $metaCapi->sendEvent($this->eventData);
        $ga4Mp->sendEvent($this->eventData);
    }
}
