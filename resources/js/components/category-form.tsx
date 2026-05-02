import { store, update } from '@/actions/App/Http/Controllers/CategoryController';
import { useForm } from '@inertiajs/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import React, { useEffect } from 'react';
import { toast } from './toast';

export interface CategoryData {
    id?: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense';
}

interface Props {
    initialData?: CategoryData;
    onSuccess: () => void;
    onCancel: () => void;
}

const emptyForm: CategoryData = {
    name: '',
    icon: '🏷️',
    color: '#6366f1',
    type: 'expense',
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

const SUGGESTED_COLORS = [
    '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#14b8a6',
    '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
    '#d946ef', '#ec4899', '#f43f5e'
];

export default function CategoryForm({ initialData, onSuccess, onCancel }: Props) {
    const isEdit = !!initialData?.id;

    const form = useForm<CategoryData>(initialData ?? emptyForm);

    useEffect(() => {
        form.reset();
        if (initialData) {
            form.setData(initialData);
        }
    }, [initialData?.id]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isEdit && initialData?.id) {
            form.put(update(initialData.id).url, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Category updated successfully');
                    onSuccess();
                },
                onError: () => toast.error('Please check the form for errors.'),
            });
        } else {
            form.post(store().url, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Category created successfully');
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
                            onClick={() => form.setData('type', t)}
                            className={`text-mono relative flex-1 rounded-full py-2 text-xs capitalize transition-all ${
                                form.data.type === t ? 'text-white' : 'text-white/40 hover:text-white/70'
                            }`}
                        >
                            {form.data.type === t && (
                                <span
                                    className="absolute inset-0 rounded-full"
                                    style={{
                                        backgroundColor: t === 'income' ? '#10b98122' : '#f43f5e22',
                                    }}
                                />
                            )}
                            <span className="relative z-10">{t}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Name */}
            <div>
                <Label>Name</Label>
                <input
                    type="text"
                    placeholder="e.g. Salary, Snacks, Rent..."
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    className={inputCls}
                />
                <FieldError message={form.errors.name} />
            </div>

            {/* Icon + Color — side by side */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Icon (Emoji)</Label>
                    <input
                        type="text"
                        placeholder="e.g. 🍔"
                        value={form.data.icon}
                        onChange={(e) => form.setData('icon', e.target.value)}
                        className={inputCls + ' text-center text-xl'}
                    />
                    <FieldError message={form.errors.icon} />
                </div>
                <div>
                    <Label>Color</Label>
                    <div className="flex items-center gap-3">
                        <input
                            type="color"
                            value={form.data.color}
                            onChange={(e) => form.setData('color', e.target.value)}
                            className="h-10 w-10 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                        />
                        <input
                            type="text"
                            value={form.data.color}
                            onChange={(e) => form.setData('color', e.target.value)}
                            className={inputCls + ' uppercase'}
                        />
                    </div>
                    <FieldError message={form.errors.color} />
                </div>
            </div>

            {/* Suggested Colors */}
            <div>
                <Label>Suggested Colors</Label>
                <div className="flex flex-wrap gap-2">
                    {SUGGESTED_COLORS.map(color => (
                        <button
                            key={color}
                            type="button"
                            onClick={() => form.setData('color', color)}
                            className="h-6 w-6 rounded-full transition-transform hover:scale-110"
                            style={{ backgroundColor: color }}
                        />
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="text-mono flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-bold text-white transition-all hover:bg-white/10"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={form.processing}
                    className="text-mono flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/90 py-3 text-sm font-bold text-indigo-950 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {form.processing ? (
                        <Loader2 size={14} className="animate-spin" />
                    ) : isEdit ? (
                        'Update'
                    ) : (
                        'Save'
                    )}
                </button>
            </div>
        </form>
    );
}
