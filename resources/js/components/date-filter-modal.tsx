import { router } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
import Modal from './modal';

interface Props {
    open: boolean;
    onClose: () => void;
    startDate: string;
    endDate: string;
}

export default function DateFilterModal({ open, onClose, startDate, endDate }: Props) {
    const [start, setStart] = useState(startDate);
    const [end, setEnd] = useState(endDate);

    useEffect(() => {
        if (open) {
            setStart(startDate);
            setEnd(endDate);
        }
    }, [open, startDate, endDate]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/',
            { start_date: start, end_date: end },
            { preserveState: true, preserveScroll: true, onSuccess: () => onClose() },
        );
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Select Date Range"
            description="Filter your transactions and budget by a specific date range."
        >
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div>
                    <label className="text-mono mb-1.5 block text-[10px] tracking-wider text-white/40 uppercase">
                        Start Date
                    </label>
                    <input
                        type="date"
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none transition-all focus:border-white/30 focus:bg-white/8 focus:ring-0 cursor-pointer"
                        required
                    />
                </div>
                <div>
                    <label className="text-mono mb-1.5 block text-[10px] tracking-wider text-white/40 uppercase">
                        End Date
                    </label>
                    <input
                        type="date"
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none transition-all focus:border-white/30 focus:bg-white/8 focus:ring-0 cursor-pointer"
                        required
                    />
                </div>
                
                <div className="flex gap-3 pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-mono flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-bold text-white transition-all hover:bg-white/10"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="text-mono flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/90 py-3 text-sm font-bold text-indigo-950 transition-all hover:bg-white"
                    >
                        Apply Filter
                    </button>
                </div>
            </form>
        </Modal>
    );
}
