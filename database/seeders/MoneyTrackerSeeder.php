<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Database\Seeder;

class MoneyTrackerSeeder extends Seeder
{
    public function run(): void
    {
        // --- Categories ---
        $categories = [
            // Expense categories
            ['name' => 'Food & Drinks',   'icon' => '🍜', 'color' => '#f97316', 'type' => 'expense'],
            ['name' => 'Transport',       'icon' => '🚗', 'color' => '#3b82f6', 'type' => 'expense'],
            ['name' => 'Shopping',        'icon' => '🛍️', 'color' => '#ec4899', 'type' => 'expense'],
            ['name' => 'Entertainment',   'icon' => '🎮', 'color' => '#8b5cf6', 'type' => 'expense'],
            ['name' => 'Bills & Utilities', 'icon' => '💡', 'color' => '#eab308', 'type' => 'expense'],
            ['name' => 'Health',          'icon' => '💊', 'color' => '#ef4444', 'type' => 'expense'],
            ['name' => 'Education',       'icon' => '📚', 'color' => '#14b8a6', 'type' => 'expense'],
            ['name' => 'Miscellaneous',   'icon' => '📦', 'color' => '#6b7280', 'type' => 'expense'],
            // Income categories
            ['name' => 'Salary',          'icon' => '💼', 'color' => '#10b981', 'type' => 'income'],
            ['name' => 'Freelance',       'icon' => '💻', 'color' => '#06b6d4', 'type' => 'income'],
            ['name' => 'Investment',      'icon' => '📈', 'color' => '#22c55e', 'type' => 'income'],
            ['name' => 'Gift',            'icon' => '🎁', 'color' => '#f43f5e', 'type' => 'income'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        // --- Transactions (last 3 months) ---
        $now = now();
        $transactions = [
            // --- Current Month ---
            ['category' => 'Food & Drinks',    'type' => 'expense', 'amount' => 45000,   'description' => 'Mie Ayam Bakso',         'date' => $now->copy()->subDays(1)],
            ['category' => 'Transport',         'type' => 'expense', 'amount' => 15000,   'description' => 'Grab ke kantor',         'date' => $now->copy()->subDays(1)],
            ['category' => 'Food & Drinks',    'type' => 'expense', 'amount' => 32000,   'description' => 'Kopi & Snack',           'date' => $now->copy()->subDays(2)],
            ['category' => 'Shopping',          'type' => 'expense', 'amount' => 250000,  'description' => 'Baju di Shopee',         'date' => $now->copy()->subDays(3)],
            ['category' => 'Bills & Utilities', 'type' => 'expense', 'amount' => 120000,  'description' => 'Tagihan listrik',        'date' => $now->copy()->subDays(4)],
            ['category' => 'Salary',            'type' => 'income',  'amount' => 5000000, 'description' => 'Gaji bulan ini',        'date' => $now->copy()->startOfMonth()],
            ['category' => 'Freelance',         'type' => 'income',  'amount' => 1500000, 'description' => 'Project website client', 'date' => $now->copy()->subDays(5)],
            ['category' => 'Entertainment',     'type' => 'expense', 'amount' => 35000,   'description' => 'Netflix subscription',   'date' => $now->copy()->subDays(6)],
            ['category' => 'Food & Drinks',    'type' => 'expense', 'amount' => 75000,   'description' => 'Makan malam bersama',   'date' => $now->copy()->subDays(7)],
            ['category' => 'Health',            'type' => 'expense', 'amount' => 90000,   'description' => 'Vitamin & suplemen',    'date' => $now->copy()->subDays(8)],
            ['category' => 'Transport',         'type' => 'expense', 'amount' => 50000,   'description' => 'Bensin motor',           'date' => $now->copy()->subDays(9)],
            ['category' => 'Education',         'type' => 'expense', 'amount' => 150000,  'description' => 'Kursus online Udemy',   'date' => $now->copy()->subDays(10)],

            // --- Last Month ---
            ['category' => 'Salary',            'type' => 'income',  'amount' => 5000000, 'description' => 'Gaji bulan lalu',       'date' => $now->copy()->subMonths(1)->startOfMonth()],
            ['category' => 'Food & Drinks',    'type' => 'expense', 'amount' => 62000,   'description' => 'Warung Padang',          'date' => $now->copy()->subMonths(1)->subDays(2)],
            ['category' => 'Shopping',          'type' => 'expense', 'amount' => 380000,  'description' => 'Sepatu baru',            'date' => $now->copy()->subMonths(1)->subDays(5)],
            ['category' => 'Bills & Utilities', 'type' => 'expense', 'amount' => 120000,  'description' => 'Tagihan listrik',        'date' => $now->copy()->subMonths(1)->subDays(6)],
            ['category' => 'Freelance',         'type' => 'income',  'amount' => 800000,  'description' => 'Desain logo klien',      'date' => $now->copy()->subMonths(1)->subDays(10)],
            ['category' => 'Transport',         'type' => 'expense', 'amount' => 28000,   'description' => 'Parkir & tol',           'date' => $now->copy()->subMonths(1)->subDays(12)],
            ['category' => 'Entertainment',     'type' => 'expense', 'amount' => 75000,   'description' => 'Bioskop',                'date' => $now->copy()->subMonths(1)->subDays(15)],
            ['category' => 'Health',            'type' => 'expense', 'amount' => 250000,  'description' => 'Check-up dokter',        'date' => $now->copy()->subMonths(1)->subDays(18)],
            ['category' => 'Gift',              'type' => 'income',  'amount' => 500000,  'description' => 'Hadiah ulang tahun',     'date' => $now->copy()->subMonths(1)->subDays(20)],
            ['category' => 'Food & Drinks',    'type' => 'expense', 'amount' => 48000,   'description' => 'Bakso & Es Teh',        'date' => $now->copy()->subMonths(1)->subDays(22)],
            ['category' => 'Miscellaneous',     'type' => 'expense', 'amount' => 55000,   'description' => 'Alat tulis kantor',     'date' => $now->copy()->subMonths(1)->subDays(25)],

            // --- 2 Months Ago ---
            ['category' => 'Salary',            'type' => 'income',  'amount' => 5000000, 'description' => 'Gaji 2 bulan lalu',     'date' => $now->copy()->subMonths(2)->startOfMonth()],
            ['category' => 'Shopping',          'type' => 'expense', 'amount' => 620000,  'description' => 'Tas ransel baru',        'date' => $now->copy()->subMonths(2)->subDays(3)],
            ['category' => 'Food & Drinks',    'type' => 'expense', 'amount' => 85000,   'description' => 'Makan di restoran',     'date' => $now->copy()->subMonths(2)->subDays(7)],
            ['category' => 'Investment',        'type' => 'income',  'amount' => 200000,  'description' => 'Dividen reksa dana',    'date' => $now->copy()->subMonths(2)->subDays(10)],
            ['category' => 'Bills & Utilities', 'type' => 'expense', 'amount' => 120000,  'description' => 'Tagihan listrik',        'date' => $now->copy()->subMonths(2)->subDays(12)],
            ['category' => 'Transport',         'type' => 'expense', 'amount' => 45000,   'description' => 'Bensin + tol',           'date' => $now->copy()->subMonths(2)->subDays(14)],
            ['category' => 'Freelance',         'type' => 'income',  'amount' => 2000000, 'description' => 'Project mobile app',    'date' => $now->copy()->subMonths(2)->subDays(15)],
            ['category' => 'Entertainment',     'type' => 'expense', 'amount' => 110000,  'description' => 'Spotify + YouTube',     'date' => $now->copy()->subMonths(2)->subDays(18)],
            ['category' => 'Education',         'type' => 'expense', 'amount' => 300000,  'description' => 'Buku programming',      'date' => $now->copy()->subMonths(2)->subDays(20)],
            ['category' => 'Miscellaneous',     'type' => 'expense', 'amount' => 75000,   'description' => 'Beli charger baru',     'date' => $now->copy()->subMonths(2)->subDays(25)],
        ];

        $categoryMap = Category::all()->keyBy('name');

        foreach ($transactions as $t) {
            $category = $categoryMap->get($t['category']);
            if (! $category) {
                continue;
            }

            Transaction::create([
                'category_id' => $category->id,
                'type' => $t['type'],
                'amount' => $t['amount'],
                'description' => $t['description'],
                'date' => $t['date'],
                'notes' => null,
            ]);
        }
    }
}
