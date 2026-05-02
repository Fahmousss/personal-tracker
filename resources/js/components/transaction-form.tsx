import { useForm } from '@inertiajs/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import React, { useEffect } from 'react';
import {
    store,
    update,
} from '@/actions/App/Http/Controllers/TransactionController';
import { toast } from '@/components/toast';

export interface CategoryOption {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense';
}

export interface TransactionData {
    id?: number;
    category_id: number | '';
    type: 'income' | 'expense';
    amount: number | '';
    description: string;
    date: string;
    notes: string;
}

interface Props {
    categories: CategoryOption[];
    initialData?: TransactionData;
    onSuccess: () => void;
}

const emptyForm: TransactionData = {
    category_id: '',
    type: 'expense',
    amount: '',
    description: '',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
};

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <div className="mt-1.5 flex items-center gap-1.5 text-rose-400">
            <AlertCircle size={10} />
            <p className="text-mono text-[10px]">{message}</p>
        </div>
    );
}

function Label({ children }: { children: React.ReactNode }) {
    return (
        <label className="text-mono mb-1.5 block text-[10px] tracking-wider text-white/40 uppercase">
            {children}
        </label>
    );
}

const inputCls =
    'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none transition-all focus:border-white/30 focus:bg-white/8 focus:ring-0';

export default function TransactionForm({
    categories,
    initialData,
    onSuccess,
}: Props) {
    const isEdit = !!initialData?.id;

    const form = useForm<TransactionData>(initialData ?? emptyForm);

    // Reset form when initialData changes (e.g. switching between edit targets)
    useEffect(() => {
        form.reset();
        if (initialData) {
            form.setData(initialData);
        }
    }, [initialData?.id]);

    // Filter categories by selected type
    const filteredCategories = categories.filter(
        (c) => c.type === form.data.type,
    );

    const handleTypeChange = (type: 'income' | 'expense') => {
        form.setData((prev) => ({ ...prev, type, category_id: '' }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isEdit && initialData?.id) {
            form.put(update(initialData.id).url, {
                preserveScroll: true,
                onSuccess: () => onSuccess(),
                onError: () => toast.error('Please check the form for errors.'),
            });
        } else {
            form.post(store().url, {
                preserveScroll: true,
                onSuccess: () => {
                    form.reset();
                    onSuccess();
                },
                onError: () => toast.error('Please check the form for errors.'),
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Type Toggle */}
            <div>
                <Label>Type</Label>
                <div className="glass-nav flex items-center gap-1 p-1">
                    {(['expense', 'income'] as const).map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => handleTypeChange(t)}
                            className={`text-mono relative flex-1 rounded-full py-2 text-xs capitalize transition-all ${
                                form.data.type === t
                                    ? 'text-white'
                                    : 'text-white/40 hover:text-white/70'
                            }`}
                        >
                            {form.data.type === t && (
                                <span
                                    className="absolute inset-0 rounded-full"
                                    style={{
                                        backgroundColor:
                                            t === 'income'
                                                ? '#10b98122'
                                                : '#f43f5e22',
                                    }}
                                />
                            )}
                            <span className="relative z-10">{t}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Category */}
            <div>
                <Label>Category</Label>
                <select
                    value={form.data.category_id}
                    onChange={(e) =>
                        form.setData('category_id', Number(e.target.value))
                    }
                    className={inputCls + ' cursor-pointer'}
                >
                    <option value="" disabled className="bg-indigo-950">
                        Select a category...
                    </option>
                    {filteredCategories.map((cat) => (
                        <option
                            key={cat.id}
                            value={cat.id}
                            className="bg-indigo-950"
                        >
                            {cat.icon} {cat.name}
                        </option>
                    ))}
                </select>
                <FieldError message={form.errors.category_id} />
            </div>

            {/* Description */}
            <div>
                <Label>Description</Label>
                <input
                    type="text"
                    placeholder="e.g. Mie Ayam Bakso"
                    value={form.data.description}
                    onChange={(e) =>
                        form.setData('description', e.target.value)
                    }
                    className={inputCls}
                />
                <FieldError message={form.errors.description} />
            </div>

            {/* Amount + Date — side by side */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Amount (Rp)</Label>
                    <input
                        type="number"
                        min="1"
                        placeholder="e.g. 50000"
                        value={form.data.amount}
                        onChange={(e) =>
                            form.setData(
                                'amount',
                                e.target.value === ''
                                    ? ''
                                    : Number(e.target.value),
                            )
                        }
                        className={inputCls}
                    />
                    <FieldError message={form.errors.amount} />
                </div>
                <div>
                    <Label>Date</Label>
                    <input
                        type="date"
                        value={form.data.date}
                        onChange={(e) => form.setData('date', e.target.value)}
                        className={inputCls + ' cursor-pointer'}
                    />
                    <FieldError message={form.errors.date} />
                </div>
            </div>

            {/* Notes */}
            <div>
                <Label>Notes (optional)</Label>
                <textarea
                    placeholder="Any additional notes..."
                    value={form.data.notes}
                    onChange={(e) => form.setData('notes', e.target.value)}
                    rows={2}
                    className={inputCls + ' resize-none'}
                />
                <FieldError message={form.errors.notes} />
            </div>

            {/* Submit */}
            <button
                type="submit"
                disabled={form.processing}
                className="text-mono flex w-full items-center justify-center gap-2 rounded-xl bg-white/90 py-3 text-sm font-bold text-indigo-950 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
                {form.processing ? (
                    <>
                        <Loader2 size={14} className="animate-spin" />
                        Saving...
                    </>
                ) : isEdit ? (
                    'Update Transaction'
                ) : (
                    'Add Transaction'
                )}
            </button>
        </form>
    );
}
