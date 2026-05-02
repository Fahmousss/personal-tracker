import { Head, router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowDownLeft,
    ArrowUpRight,
    BarChart3,
    Edit2,
    Plus,
    Trash2,
    TrendingDown,
    TrendingUp,
    Wallet,
    Settings,
    Tags,
    Calendar,
    AlertTriangle,
} from 'lucide-react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/TransactionController';
import AllocationsModal from '@/components/allocations-modal';
import BarChart from '@/components/bar-chart';
import CustomCursor from '@/components/custom-cursor';
import DateFilterModal from '@/components/date-filter-modal';
import ManageCategoriesModal from '@/components/manage-categories-modal';
import Modal from '@/components/modal';
import SmoothScrollProvider from '@/components/smooth-scroll-provider';
import Toast, { toast } from '@/components/toast';
import TransactionForm, {
    type TransactionData,
} from '@/components/transaction-form';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Category {
    id: number;
    name: string;
    icon: string;
    color: string;
    total: number;
    allocation_percentage: number;
}

interface MonthlySummary {
    month: string;
    income: number;
    expense: number;
}

interface Transaction {
    id: number;
    type: 'income' | 'expense';
    amount: number;
    description: string;
    date: string;
    category_id: number;
    category: {
        id: number;
        name: string;
        icon: string;
        color: string;
    };
}

interface Stats {
    balance: number;
    totalIncome: number;
    totalExpense: number;
    periodIncome: number;
    periodExpense: number;
}

interface Props {
    stats: Stats;
    monthlySummary: MonthlySummary[];
    categoryBreakdown: Category[];
    transactions: Transaction[];
    categories: any[];
    filters: {
        start_date: string;
        end_date: string;
    };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);

const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
    });

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
    label,
    value,
    icon: Icon,
    accent,
    delay = 0,
    sub,
}: {
    label: string;
    value: number;
    icon: React.ElementType;
    accent: string;
    delay?: number;
    sub?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
            className="glass-card flex flex-col gap-4 p-6"
        >
            <div className="flex items-center justify-between">
                <p className="text-mono text-xs text-white/40">{label}</p>
                <div
                    className="flex h-9 w-9 items-center justify-center rounded-full"
                    style={{ backgroundColor: accent + '22' }}
                >
                    <Icon size={18} style={{ color: accent }} />
                </div>
            </div>
            <div>
                <p className="text-serif text-3xl font-bold text-white">
                    {formatRupiah(value)}
                </p>
                {sub && (
                    <p className="text-mono mt-1 text-[10px] text-white/30">
                        {sub}
                    </p>
                )}
            </div>
        </motion.div>
    );
}

function CategoryBar({
    category,
    total,
    periodIncome,
}: {
    category: Category;
    total: number;
    periodIncome: number;
}) {
    const hasAllocation = category.allocation_percentage > 0;
    const targetAmount = hasAllocation
        ? (periodIncome * category.allocation_percentage) / 100
        : total;

    // If we have an allocation, we show percentage of budget used. Otherwise, percentage of total expenses.
    const pct =
        targetAmount > 0
            ? Math.round((category.total / targetAmount) * 100)
            : 0;
    const overBudget = hasAllocation && category.total > targetAmount;

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-base">{category.icon}</span>
                    <div className="flex flex-col">
                        <span className="text-mono text-xs text-white/70">
                            {category.name}
                        </span>
                        {hasAllocation && (
                            <span className="text-mono text-[9px] text-white/30">
                                Allocated {category.allocation_percentage}%
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex flex-col items-end gap-0.5">
                    <div className="flex items-center gap-2">
                        <span
                            className={`text-mono text-xs ${overBudget ? 'font-bold text-rose-400' : 'text-white/40'}`}
                        >
                            {pct}%
                        </span>
                        <span className="text-mono text-xs text-white">
                            {formatRupiah(category.total)}
                        </span>
                    </div>
                    {hasAllocation && (
                        <span className="text-mono text-[9px] text-white/30">
                            of {formatRupiah(targetAmount)}
                        </span>
                    )}
                </div>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(pct, 100)}%` }}
                    transition={{
                        duration: 0.8,
                        delay: 0.3,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`h-full rounded-full transition-colors ${overBudget ? 'bg-rose-400' : ''}`}
                    style={{
                        backgroundColor: overBudget
                            ? undefined
                            : category.color,
                    }}
                />
            </div>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Welcome({
    stats,
    monthlySummary,
    categoryBreakdown,
    transactions,
    categories,
    filters,
}: Props) {
    const [activeTab, setActiveTab] = useState<'all' | 'income' | 'expense'>(
        'all',
    );
    const [isDateFilterModalOpen, setIsDateFilterModalOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAllocationsModalOpen, setIsAllocationsModalOpen] = useState(false);
    const [isManageCategoriesModalOpen, setIsManageCategoriesModalOpen] =
        useState(false);
    const [editingTx, setEditingTx] = useState<TransactionData | undefined>(
        undefined,
    );

    const openCreateModal = () => {
        setEditingTx(undefined);
        setIsModalOpen(true);
    };

    const openEditModal = (tx: Transaction) => {
        setEditingTx({
            id: tx.id,
            category_id: tx.category.id, // Using category object id since we have eager loaded category
            type: tx.type,
            amount: tx.amount,
            description: tx.description,
            date: tx.date,
            notes: (tx as any).notes || '', // Accessing notes if it exists on type
        });
        setIsModalOpen(true);
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this transaction?')) {
            router.delete(destroy(id).url, {
                preserveScroll: true,
                onError: () => toast.error('Failed to delete transaction.'),
            });
        }
    };

    const totalCategoryExpense = categoryBreakdown.reduce(
        (s, c) => s + c.total,
        0,
    );

    const filteredTransactions = transactions.filter((t) => {
        if (activeTab === 'all') return true;
        return t.type === activeTab;
    });

    const isApproachingLimit =
        stats.periodIncome > 0 &&
        stats.periodExpense >= stats.periodIncome * 0.85;
    const isOverLimit =
        stats.periodIncome > 0 && stats.periodExpense >= stats.periodIncome;
    const isWarning = isApproachingLimit || isOverLimit;

    return (
        <SmoothScrollProvider>
            <Head title="Money Tracker" />
            <Toast />
            {/* Flying Banner */}
            <AnimatePresence>
                {isWarning && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 16 }}
                        exit={{ opacity: 0, y: -50 }}
                        className={`fixed top-0 left-1/2 z-50 flex w-max max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-full border px-6 py-3 text-sm shadow-2xl backdrop-blur-xl transition-colors duration-500 ${
                            isOverLimit
                                ? 'border-rose-500/30 bg-rose-500/20 shadow-rose-500/20'
                                : 'border-amber-500/30 bg-amber-500/20 shadow-amber-500/20'
                        }`}
                    >
                        <AlertTriangle
                            size={16}
                            className={
                                isOverLimit ? 'text-rose-400' : 'text-amber-400'
                            }
                        />
                        <span className="text-mono text-xs font-medium text-white">
                            {isOverLimit
                                ? 'Warning: You have exceeded your income!'
                                : 'Caution: Approaching your income limit.'}
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Custom cursor (desktop only) */}
            <div className="hidden lg:block">
                <CustomCursor />
            </div>
            {/* Ambient blobs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute top-[-10%] left-[-5%] h-[40%] w-[40%] rounded-full bg-indigo-600/15 blur-[120px]" />
                <div className="absolute right-[-5%] bottom-[-10%] h-[35%] w-[35%] rounded-full bg-emerald-500/10 blur-[120px]" />
            </div>
            <div className="relative min-h-screen px-4 py-8 sm:cursor-none sm:px-6 lg:px-10">
                {/* ── Header ── */}
                <motion.header
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="mb-10 flex items-center justify-between"
                >
                    <div>
                        <h1 className="text-serif text-3xl text-white md:text-4xl">
                            Money Tracker
                        </h1>
                        <p className="text-mono mt-1 text-xs text-white/30">
                            Personal Finance Overview
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsDateFilterModalOpen(true)}
                            className="glass-nav flex items-center gap-2 bg-white/5 px-4 py-2 transition-colors hover:bg-white/10"
                            title="Filter Date"
                        >
                            <Calendar size={14} className="text-white/50" />
                            <span className="text-mono hidden text-xs text-white/50 sm:inline">
                                {new Date(
                                    filters.start_date,
                                ).toLocaleDateString('id-ID', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}
                                {' - '}
                                {new Date(filters.end_date).toLocaleDateString(
                                    'id-ID',
                                    {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    },
                                )}
                            </span>
                        </button>
                        <button
                            onClick={() => setIsManageCategoriesModalOpen(true)}
                            className="glass-nav flex items-center gap-2 bg-white/5 px-4 py-2 transition-colors hover:bg-white/10"
                            title="Manage Categories"
                        >
                            <Tags size={14} className="text-white/70" />
                            <span className="text-mono hidden text-xs text-white/70 sm:inline">
                                Manage Categories
                            </span>
                        </button>
                        <button
                            onClick={openCreateModal}
                            className="glass-nav flex items-center gap-2 bg-white/10 px-4 py-2 transition-colors hover:bg-white/20"
                        >
                            <Plus size={14} className="text-white" />
                            <span className="text-mono text-xs text-white">
                                Add Transaction
                            </span>
                        </button>
                    </div>
                </motion.header>

                {/* ── Stats Grid ── */}
                <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Net Balance"
                        value={stats.balance}
                        icon={Wallet}
                        accent="#6366f1"
                        delay={0}
                        sub="All time"
                    />
                    <StatCard
                        label="Total Income"
                        value={stats.totalIncome}
                        icon={TrendingUp}
                        accent="#10b981"
                        delay={0.08}
                        sub="All time"
                    />
                    <StatCard
                        label="Total Expenses"
                        value={stats.totalExpense}
                        icon={TrendingDown}
                        accent="#f43f5e"
                        delay={0.16}
                        sub="All time"
                    />
                    <StatCard
                        label="Selected Period"
                        value={stats.periodExpense}
                        icon={BarChart3}
                        accent="#f97316"
                        delay={0.24}
                        sub={`Income: ${formatRupiah(stats.periodIncome)}`}
                    />
                </div>

                {/* ── Middle Row: Chart + Category Breakdown ── */}
                <div className="mb-8 grid gap-6 lg:grid-cols-5">
                    {/* Bar Chart — 6 months */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.6,
                            delay: 0.3,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        className="glass-card p-6 lg:col-span-3"
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-serif text-lg text-white">
                                    Monthly Overview
                                </h2>
                                <p className="text-mono mt-0.5 text-[10px] text-white/30">
                                    Last 6 months
                                </p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
                                    <span className="text-mono text-[9px] text-white/40">
                                        Income
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-rose-400/70" />
                                    <span className="text-mono text-[9px] text-white/40">
                                        Expense
                                    </span>
                                </div>
                            </div>
                        </div>
                        <BarChart data={monthlySummary} />
                    </motion.div>

                    {/* Category Breakdown */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.6,
                            delay: 0.38,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        className="glass-card flex flex-col p-6 lg:col-span-2"
                    >
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <h2 className="text-serif mb-1 text-lg text-white">
                                    Expenses by Category
                                </h2>
                                <p className="text-mono text-[10px] text-white/30">
                                    {new Date(
                                        filters.start_date,
                                    ).toLocaleDateString('id-ID', {
                                        month: 'short',
                                        year: 'numeric',
                                    })}{' '}
                                    -{' '}
                                    {new Date(
                                        filters.end_date,
                                    ).toLocaleDateString('id-ID', {
                                        month: 'short',
                                        year: 'numeric',
                                    })}{' '}
                                    breakdown
                                </p>
                            </div>
                            <button
                                onClick={() => setIsAllocationsModalOpen(true)}
                                className="rounded-lg p-2 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                                title="Set Allocations"
                            >
                                <Settings size={16} />
                            </button>
                        </div>

                        {categoryBreakdown.length === 0 ? (
                            <p className="text-mono text-xs text-white/20">
                                No expense data yet.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {categoryBreakdown
                                    .filter((c) => c.allocation_percentage > 0)
                                    .slice(0, 6)
                                    .map((cat, i) => (
                                        <motion.div
                                            key={cat.id}
                                            initial={{ opacity: 0, x: 16 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                                duration: 0.5,
                                                delay: 0.45 + i * 0.06,
                                            }}
                                        >
                                            <CategoryBar
                                                category={cat}
                                                total={totalCategoryExpense}
                                                periodIncome={
                                                    stats.periodIncome
                                                }
                                            />
                                        </motion.div>
                                    ))}
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* ── Recent Transactions ── */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.45,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    className="glass-card p-6"
                >
                    {/* Header + Tabs */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-serif text-lg text-white">
                                Recent Transactions
                            </h2>
                            <p className="text-mono mt-0.5 text-[10px] text-white/30">
                                Latest activity
                            </p>
                        </div>
                        {/* Filter tabs */}
                        <div className="glass-nav flex items-center gap-1 p-1">
                            {(['all', 'income', 'expense'] as const).map(
                                (tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`text-mono relative rounded-full px-4 py-1.5 text-xs transition-all ${
                                            activeTab === tab
                                                ? 'text-white'
                                                : 'text-white/40 hover:text-white/70'
                                        }`}
                                    >
                                        {activeTab === tab && (
                                            <motion.div
                                                layoutId="activeTab"
                                                className="absolute inset-0 rounded-full bg-white/10"
                                            />
                                        )}
                                        <span className="relative z-10 capitalize">
                                            {tab}
                                        </span>
                                    </button>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Transaction List */}
                    <div className="space-y-2">
                        <AnimatePresence mode="popLayout">
                            {filteredTransactions.length === 0 ? (
                                <motion.p
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-mono py-8 text-center text-xs text-white/20"
                                >
                                    No transactions found.
                                </motion.p>
                            ) : (
                                filteredTransactions.map((tx, i) => (
                                    <motion.div
                                        key={tx.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{
                                            duration: 0.35,
                                            delay: i * 0.04,
                                        }}
                                        className="flex items-center justify-between rounded-xl border border-white/5 bg-white/3 px-4 py-3 transition-colors hover:bg-white/5"
                                    >
                                        {/* Left: icon + info */}
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                                                style={{
                                                    backgroundColor:
                                                        tx.category.color +
                                                        '22',
                                                }}
                                            >
                                                {tx.category.icon}
                                            </div>
                                            <div>
                                                <p className="text-serif text-sm font-medium text-white">
                                                    {tx.description}
                                                </p>
                                                <p className="text-mono text-[10px] text-white/30">
                                                    {tx.category.name} •{' '}
                                                    {formatDate(tx.date)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Right: amount + arrow + actions */}
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`text-mono text-sm font-bold ${
                                                        tx.type === 'income'
                                                            ? 'text-emerald-400'
                                                            : 'text-rose-400'
                                                    }`}
                                                >
                                                    {tx.type === 'income'
                                                        ? '+'
                                                        : '-'}
                                                    {formatRupiah(tx.amount)}
                                                </span>
                                                {tx.type === 'income' ? (
                                                    <ArrowUpRight
                                                        size={14}
                                                        className="text-emerald-400/60"
                                                    />
                                                ) : (
                                                    <ArrowDownLeft
                                                        size={14}
                                                        className="text-rose-400/60"
                                                    />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 sm:opacity-100">
                                                <button
                                                    onClick={() =>
                                                        openEditModal(tx)
                                                    }
                                                    className="rounded-lg p-1.5 text-white/40 hover:bg-white/10 hover:text-white"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleDelete(tx.id)
                                                    }
                                                    className="rounded-lg p-1.5 text-white/40 hover:bg-rose-500/20 hover:text-rose-400"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>

                {/* ── Footer ── */}
                <motion.footer
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.7 }}
                    className="mt-10 text-center"
                >
                    <p className="text-mono text-[10px] text-white/20">
                        Personal Money Tracker • {new Date().getFullYear()}
                    </p>
                </motion.footer>
            </div>
            {/* CRUD Modal */}
            <Modal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingTx ? 'Edit Transaction' : 'New Transaction'}
                description={
                    editingTx
                        ? 'Update the details below.'
                        : 'Add a new income or expense.'
                }
            >
                <TransactionForm
                    categories={categories}
                    initialData={editingTx}
                    onSuccess={() => setIsModalOpen(false)}
                />
            </Modal>
            {/* Allocations Modal */}
            <AllocationsModal
                open={isAllocationsModalOpen}
                onClose={() => setIsAllocationsModalOpen(false)}
                categories={categories}
            />
            {/* Manage Categories Modal */}
            <ManageCategoriesModal
                open={isManageCategoriesModalOpen}
                onClose={() => setIsManageCategoriesModalOpen(false)}
                categories={categories}
            />

            {/* Date Filter Modal */}
            <DateFilterModal
                open={isDateFilterModalOpen}
                onClose={() => setIsDateFilterModalOpen(false)}
                startDate={filters.start_date}
                endDate={filters.end_date}
            />
        </SmoothScrollProvider>
    );
}
