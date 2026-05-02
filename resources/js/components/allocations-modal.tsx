import { update } from '@/actions/App/Http/Controllers/CategoryAllocationController';
import { useForm } from '@inertiajs/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import React, { useEffect } from 'react';
import Modal from './modal';
import { toast } from './toast';

export interface AllocationCategory {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense';
    allocation_percentage: number;
}

interface Props {
    open: boolean;
    onClose: () => void;
    categories: AllocationCategory[];
}

interface AllocationData {
    id: number;
    allocation_percentage: number;
}

export default function AllocationsModal({ open, onClose, categories }: Props) {
    const expenseCategories = categories.filter((c) => c.type === 'expense');

    const form = useForm<{ allocations: AllocationData[] }>({
        allocations: [],
    });

    useEffect(() => {
        if (open) {
            form.setData(
                'allocations',
                expenseCategories.map((c) => ({
                    id: c.id,
                    allocation_percentage: c.allocation_percentage,
                }))
            );
        }
    }, [open, categories]);

    const totalPercentage = form.data.allocations.reduce(
        (sum, a) => sum + (a.allocation_percentage || 0),
        0
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (totalPercentage > 100) {
            toast.error('Total percentage cannot exceed 100%');
            return;
        }

        form.put(update().url, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Allocations updated successfully');
                onClose();
            },
            onError: () => toast.error('Failed to update allocations'),
        });
    };

    const handlePercentageChange = (id: number, value: string) => {
        let parsed = parseInt(value, 10);
        if (isNaN(parsed)) parsed = 0;
        if (parsed < 0) parsed = 0;
        if (parsed > 100) parsed = 100;

        form.setData('allocations', form.data.allocations.map(a => 
            a.id === id ? { ...a, allocation_percentage: parsed } : a
        ));
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Set Budget Allocations"
            description="Divide your income into percentages for each expense category (Max 100%)."
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                    {expenseCategories.map((cat) => {
                        const allocation = form.data.allocations.find((a) => a.id === cat.id);
                        const val = allocation ? allocation.allocation_percentage : 0;
                        return (
                            <div key={cat.id} className="flex items-center gap-4">
                                <div className="flex flex-1 items-center gap-3">
                                    <div
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                                        style={{ backgroundColor: cat.color + '22' }}
                                    >
                                        {cat.icon}
                                    </div>
                                    <span className="text-sm font-medium text-white">{cat.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={val || ''}
                                        onChange={(e) => handlePercentageChange(cat.id, e.target.value)}
                                        className="w-16 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-center text-sm text-white focus:border-white/30 focus:outline-none"
                                        placeholder="0"
                                    />
                                    <span className="text-mono text-sm text-white/40">%</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="rounded-xl bg-white/5 p-4">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-mono text-xs text-white/60">Total Allocated</span>
                        <span className={`text-mono text-sm font-bold ${totalPercentage > 100 ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {totalPercentage}% / 100%
                        </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                            className={`h-full rounded-full transition-all duration-300 ${totalPercentage > 100 ? 'bg-rose-400' : 'bg-emerald-400'}`}
                            style={{ width: `${Math.min(totalPercentage, 100)}%` }}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={form.processing || totalPercentage > 100}
                    className="text-mono flex w-full items-center justify-center gap-2 rounded-xl bg-white/90 py-3 text-sm font-bold text-indigo-950 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {form.processing ? (
                        <>
                            <Loader2 size={14} className="animate-spin" />
                            Saving...
                        </>
                    ) : (
                        'Save Allocations'
                    )}
                </button>
            </form>
        </Modal>
    );
}
