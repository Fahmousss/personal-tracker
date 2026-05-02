import { router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/CategoryController';
import CategoryForm, { type CategoryData } from './category-form';
import Modal from './modal';
import { toast } from './toast';

export interface CategoryOption {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense';
}

interface Props {
    open: boolean;
    onClose: () => void;
    categories: CategoryOption[];
}

export default function ManageCategoriesModal({
    open,
    onClose,
    categories,
}: Props) {
    const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingCat, setEditingCat] = useState<CategoryData | undefined>(
        undefined,
    );

    const filteredCategories = categories.filter((c) => c.type === activeTab);

    const handleCreate = () => {
        setEditingCat(undefined);
        setIsFormOpen(true);
    };

    const handleEdit = (cat: CategoryOption) => {
        setEditingCat({
            id: cat.id,
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            type: cat.type,
        });
        setIsFormOpen(true);
    };

    const handleDelete = (id: number) => {
        if (
            confirm(
                'Are you sure you want to delete this category? It will fail if there are transactions associated with it.',
            )
        ) {
            router.delete(destroy(id).url, {
                preserveScroll: true,
                onSuccess: () => toast.success('Category deleted successfully'),
                onError: () =>
                    toast.error(
                        'Failed to delete category. It might be in use.',
                    ),
            });
        }
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setEditingCat(undefined);
    };

    return (
        <Modal
            open={open}
            onClose={() => {
                onClose();
                handleCloseForm();
            }}
            title={
                isFormOpen
                    ? editingCat
                        ? 'Edit Category'
                        : 'New Category'
                    : 'Manage Categories'
            }
            description={
                isFormOpen ? '' : 'Add, edit, or delete your categories.'
            }
        >
            <AnimatePresence mode="wait">
                {isFormOpen ? (
                    <motion.div
                        key="form"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                    >
                        <CategoryForm
                            initialData={editingCat}
                            onSuccess={handleCloseForm}
                            onCancel={handleCloseForm}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                    >
                        {/* Tabs */}
                        <div className="glass-nav mb-4 flex items-center gap-1 p-1">
                            {(['expense', 'income'] as const).map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`text-mono relative flex-1 rounded-full px-4 py-2 text-xs capitalize transition-all ${
                                        activeTab === tab
                                            ? 'text-white'
                                            : 'text-white/40 hover:text-white/70'
                                    }`}
                                >
                                    {activeTab === tab && (
                                        <motion.div
                                            layoutId="catActiveTab"
                                            className="absolute inset-0 rounded-full bg-white/10"
                                        />
                                    )}
                                    <span className="relative z-10">{tab}</span>
                                </button>
                            ))}
                        </div>

                        {/* List */}
                        <div className="max-h-[40vh] space-y-2 overflow-y-auto pr-2">
                            {filteredCategories.length === 0 ? (
                                <p className="text-mono py-8 text-center text-xs text-white/20">
                                    No {activeTab} categories found.
                                </p>
                            ) : (
                                filteredCategories.map((cat) => (
                                    <div
                                        key={cat.id}
                                        className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
                                                style={{
                                                    backgroundColor:
                                                        cat.color + '22',
                                                }}
                                            >
                                                {cat.icon}
                                            </div>
                                            <span className="text-sm font-medium text-white">
                                                {cat.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => handleEdit(cat)}
                                                className="rounded-lg p-2 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDelete(cat.id)
                                                }
                                                className="rounded-lg p-2 text-white/40 transition-colors hover:bg-rose-500/20 hover:text-rose-400"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Add Button */}
                        <button
                            onClick={handleCreate}
                            className="text-mono mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-3 text-sm text-white/60 transition-colors hover:border-white/40 hover:text-white"
                        >
                            <Plus size={14} />
                            Add New Category
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </Modal>
    );
}
