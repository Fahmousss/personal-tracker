import {
    Bar,
    BarChart as RechartsBarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

interface MonthlySummary {
    month: string;
    income: number;
    expense: number;
}

interface Props {
    data: MonthlySummary[];
}

const formatRupiahShort = (value: number) => {
    if (value === 0) return '0';
    return (
        'Rp ' +
        new Intl.NumberFormat('id-ID', {
            notation: 'compact',
            compactDisplay: 'short',
        }).format(value)
    );
};

export default function BarChart({ data }: Props) {
    // Recharts draws left to right, we usually want chronological order,
    // data might be descending (newest first). Let's reverse it so left is oldest.
    const chartData = [...data].reverse();

    return (
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart
                    data={chartData}
                    margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
                    barGap={4}
                >
                    <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'Space Mono' }}
                        dy={10}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={formatRupiahShort}
                        tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'Space Mono' }}
                    />
                    <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                                return (
                                    <div className="glass-card-strong border border-white/10 p-3 shadow-xl">
                                        <p className="text-mono mb-2 text-[10px] text-white/50 uppercase">
                                            {label}
                                        </p>
                                        <div className="space-y-1">
                                            {payload.map((entry: any, index: number) => (
                                                <div key={index} className="flex items-center gap-3">
                                                    <div className="flex items-center gap-1.5">
                                                        <span
                                                            className="h-2 w-2 rounded-full"
                                                            style={{ backgroundColor: entry.color }}
                                                        />
                                                        <span className="text-mono text-[10px] text-white/70 capitalize">
                                                            {entry.name}
                                                        </span>
                                                    </div>
                                                    <span className="text-mono text-xs font-bold text-white">
                                                        Rp {new Intl.NumberFormat('id-ID').format(entry.value)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    />
                    <Bar
                        dataKey="income"
                        name="Income"
                        fill="#34d399" // emerald-400
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                        animationDuration={1000}
                    />
                    <Bar
                        dataKey="expense"
                        name="Expense"
                        fill="#fb7185" // rose-400
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                        animationDuration={1000}
                    />
                </RechartsBarChart>
            </ResponsiveContainer>
        </div>
    );
}
