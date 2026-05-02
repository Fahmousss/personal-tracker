<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;

class CategoryAllocationController extends Controller
{
    public function update(Request $request)
    {
        $validated = $request->validate([
            'allocations' => ['required', 'array'],
            'allocations.*.id' => ['required', 'integer', 'exists:categories,id'],
            'allocations.*.allocation_percentage' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        $allocations = collect($validated['allocations']);
        $totalPercentage = $allocations->sum('allocation_percentage');

        if ($totalPercentage > 100) {
            return back()->with('error', 'Total allocation percentage cannot exceed 100%.');
        }

        foreach ($allocations as $allocation) {
            Category::where('id', $allocation['id'])
                ->update(['allocation_percentage' => $allocation['allocation_percentage']]);
        }

        return back()->with('success', 'Allocations updated successfully.');
    }
}
