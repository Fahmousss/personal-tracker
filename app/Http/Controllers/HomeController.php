<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(\Illuminate\Http\Request $request): Response
    {
        $startDateStr = $request->input('start_date', Carbon::now()->startOfMonth()->toDateString());
        $endDateStr = $request->input('end_date', Carbon::now()->endOfMonth()->toDateString());

        $startDate = Carbon::parse($startDateStr)->startOfDay();
        $endDate = Carbon::parse($endDateStr)->endOfDay();

        // All transactions with category eager loaded
        $transactions = Transaction::with('category')
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();

        // Selected period transactions
        $periodTransactions = $transactions->filter(
            fn ($t) => $t->date->between($startDate, $endDate)
        );

        $totalIncome = $transactions->where('type', 'income')->sum('amount');
        $totalExpense = $transactions->where('type', 'expense')->sum('amount');
        $balance = $totalIncome - $totalExpense;

        $periodIncome = $periodTransactions->where('type', 'income')->sum('amount');
        $periodExpense = $periodTransactions->where('type', 'expense')->sum('amount');

        // Last 6 months summary for the chart (ending on the selected end date)
        $monthlySummary = collect(range(5, 0))->map(function ($monthsAgo) use ($endDate) {
            $monthObj = $endDate->copy()->subMonths($monthsAgo);

            $monthTransactions = Transaction::whereMonth('date', $monthObj->month)
                ->whereYear('date', $monthObj->year)
                ->get();

            return [
                'month' => $monthObj->format('M'),
                'income' => $monthTransactions->where('type', 'income')->sum('amount'),
                'expense' => $monthTransactions->where('type', 'expense')->sum('amount'),
            ];
        })->values();

        // Expense breakdown by category (selected period)
        $categoryBreakdown = Category::withSum(
            ['transactions as total' => fn ($q) => $q->where('type', 'expense')->whereBetween('date', [$startDate, $endDate])],
            'amount'
        )
            ->where('type', 'expense')
            ->get(['id', 'name', 'icon', 'color', 'allocation_percentage'])
            ->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'icon' => $c->icon,
                'color' => $c->color,
                'total' => (int) ($c->total ?? 0),
                'allocation_percentage' => (int) $c->allocation_percentage,
            ])
            ->filter(fn ($c) => $c['total'] > 0 || $c['allocation_percentage'] > 0)
            ->sortByDesc('total')
            ->values();

        // List of transactions for the UI (filtered to the selected period)
        $uiTransactions = $periodTransactions->map(fn ($t) => [
            'id' => $t->id,
            'type' => $t->type,
            'amount' => $t->amount,
            'description' => $t->description,
            'date' => $t->date->toDateString(),
            'notes' => $t->notes,
            'category_id' => $t->category_id,
            'category' => [
                'id' => $t->category->id,
                'name' => $t->category->name,
                'icon' => $t->category->icon,
                'color' => $t->category->color,
            ],
        ])->values();

        // All categories for the form dropdowns and allocations
        $categories = Category::orderBy('type')->orderBy('name')->get(['id', 'name', 'icon', 'color', 'type', 'allocation_percentage']);

        return Inertia::render('welcome', [
            'filters' => [
                'start_date' => $startDateStr,
                'end_date' => $endDateStr,
            ],
            'stats' => [
                'balance' => $balance,
                'totalIncome' => $totalIncome,
                'totalExpense' => $totalExpense,
                'periodIncome' => $periodIncome,
                'periodExpense' => $periodExpense,
            ],
            'monthlySummary' => $monthlySummary,
            'categoryBreakdown' => $categoryBreakdown,
            'transactions' => $uiTransactions,
            'categories' => $categories,
        ]);
    }
}
