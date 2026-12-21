<?php

namespace Database\Seeders;

use App\Models\Building;
use Illuminate\Database\Seeder;

class DemoStallSeeder extends Seeder
{
    public function run(): void
    {
        $big = ['b1', 'b2', 'b5']; // these 3 get 30 stalls, every other building gets 20

        $year = today()->year;
        $month = today()->month;
        $past = $month > 1 ? range(1, $month - 1) : [];

        $names = [
            'Santos, Maria', 'Reyes, Juan', 'Cruz, Ana', 'Garcia, Pedro', 'Mendoza, Rosa',
            'Torres, Luis', 'Flores, Elena', 'Ramos, Carlo', 'Aquino, Liza', 'Bautista, Noel',
            'Villanueva, Joy', 'Castillo, Ben', 'Navarro, Tess', 'Salazar, Rey', 'Domingo, Gina',
        ];

        // Mostly paid, some unpaid (only this month missing), some overdue.
        $types = ['paid', 'paid', 'overdue', 'paid', 'unpaid', 'paid', 'overdue', 'paid', 'unpaid', 'paid'];

        foreach (Building::all() as $building) {
            $count = in_array($building->code, $big) ? 30 : 20;

            for ($i = 1; $i <= $count; $i++) {
                $stallNo = $building->short . '-' . str_pad($i, 2, '0', STR_PAD_LEFT);

                if ($building->stalls()->where('stall_no', $stallNo)->exists()) {
                    continue;
                }

                $stall = $building->stalls()->create([
                    'stall_no' => $stallNo,
                    'tenant_name' => $names[($i - 1) % count($names)] . ' (demo)',
                    'amount' => $building->rent,
                ]);

                $paidMonths = match ($types[($i - 1) % count($types)]) {
                    'paid' => array_merge($past, [$month]),
                    'unpaid' => $past,
                    // overdue: skip at least one earlier month
                    default => $past ? array_slice($past, 0, mt_rand(0, count($past) - 1)) : [],
                };

                foreach ($paidMonths as $m) {
                    $stall->payments()->create([
                        'year' => $year,
                        'month' => $m,
                        'amount' => $building->rent,
                        'paid_on' => now()->setDate($year, $m, 5)->toDateString(),
                    ]);
                }
            }
        }
    }
}