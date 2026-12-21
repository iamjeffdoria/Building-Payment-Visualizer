<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Building;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $buildingData = Building::query()
            ->withStallStats()
            ->with([
                'stalls' => fn ($q) => $q->orderByRaw('LENGTH(stall_no)')->orderBy('stall_no'),
                'stalls.payments' => fn ($q) => $q->where('year', today()->year),
            ])
            ->get()
            ->mapWithKeys(fn ($b) => [
                $b->code => [
                    'total' => $b->stalls_count,
                    'rate' => (float) $b->expected > 0 ? (float) $b->collected / (float) $b->expected : 0,
                    'url' => route('admin.buildings.show', $b),
                    'stalls' => $b->stalls->map(fn ($s) => [
                        'no' => $s->stall_no,
                        'name' => $s->tenant_name,
                        'amount' => $s->amount,
                        'status' => $s->status,
                        'months' => $s->payments->count(),
                        'url' => route('admin.stalls.show', $s),
                    ])->values(),
                ],
            ]);

        return view('admin.dashboard', [
            'user' => $request->user(),
            'buildingData' => $buildingData,
        ]);
    }
}