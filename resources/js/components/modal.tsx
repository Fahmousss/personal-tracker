import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { type PropsWithChildren } from 'react';

interface Props {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    maxWidth?: string;
}

export default function Modal({
    open,
    onClose,
    title,
    description,
    maxWidth = 'max-w-lg',
    children,
}: PropsWithChildren<Props>) {
    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Panel */}
                    <motion.div
                        key="panel"
                        initial={{ opacity: 0, y: 32, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.98 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className={`glass-card fixed inset-x-4 top-1/2 z-50 mx-auto w-full -translate-y-1/2 overflow-hidden ${maxWidth}`}
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between border-b border-white/8 px-6 pt-6 pb-4">
                            <div>
                                <h2 className="text-serif text-xl text-white">
                                    {title}
                                </h2>
                                {description && (
                                    <p className="text-mono mt-1 text-[10px] text-white/30">
                                        {description}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={onClose}
                                className="ml-4 shrink-0 rounded-full p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
                            {children}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
