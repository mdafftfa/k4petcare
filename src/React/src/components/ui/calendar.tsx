import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

type CalendarProps = {
    selected: Date;
    onSelect: (date: Date) => void;
};

const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toUtcDate(date: Date) {
    return new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
    );
}

const today = toUtcDate(new Date());

function formatAccessibleDate(date: Date) {
    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'full',
        timeZone: 'UTC',
    }).format(date);
}

export function Calendar({ selected, onSelect }: CalendarProps) {
    const [visibleMonth, setVisibleMonth] = useState(
        () =>
            new Date(
                Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth(), 1),
            ),
    );
    const year = visibleMonth.getUTCFullYear();
    const month = visibleMonth.getUTCMonth();
    const firstWeekday =
        (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const monthLabel = new Intl.DateTimeFormat('id-ID', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(visibleMonth);
    const canGoBack =
        year > today.getUTCFullYear() ||
        (year === today.getUTCFullYear() && month > today.getUTCMonth());

    return (
        <div
            aria-label="Pilih tanggal kedatangan"
            className="w-full"
            role="group"
        >
            <div className="mb-5 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 capitalize">
                    {monthLabel}
                </h3>
                <div className="flex items-center gap-1">
                    <button
                        aria-label="Bulan sebelumnya"
                        className="flex size-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={!canGoBack}
                        onClick={() => {
                            setVisibleMonth(
                                new Date(Date.UTC(year, month - 1, 1)),
                            );
                        }}
                        type="button"
                    >
                        <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                    <button
                        aria-label="Bulan berikutnya"
                        className="flex size-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        onClick={() => {
                            setVisibleMonth(
                                new Date(Date.UTC(year, month + 1, 1)),
                            );
                        }}
                        type="button"
                    >
                        <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                </div>
            </div>

            <div
                aria-label={monthLabel}
                className="grid grid-cols-7 gap-y-1"
                role="group"
            >
                {weekdays.map((weekday) => (
                    <div
                        aria-hidden="true"
                        className="flex h-9 items-center justify-center text-xs font-semibold text-slate-400"
                        key={weekday}
                    >
                        {weekday}
                    </div>
                ))}

                {Array.from({ length: firstWeekday }, (_, index) => (
                    <span
                        aria-hidden="true"
                        className="h-10"
                        key={`empty-${index}`}
                    />
                ))}

                {Array.from({ length: daysInMonth }, (_, index) => {
                    const day = index + 1;
                    const date = new Date(Date.UTC(year, month, day));
                    const isPast = date < today;
                    const isSelected =
                        selected.getUTCFullYear() === year &&
                        selected.getUTCMonth() === month &&
                        selected.getUTCDate() === day;
                    const isToday = date.getTime() === today.getTime();

                    return (
                        <div
                            className="flex h-10 items-center justify-center"
                            key={day}
                        >
                            <button
                                aria-current={isToday ? 'date' : undefined}
                                aria-label={formatAccessibleDate(date)}
                                aria-pressed={isSelected}
                                className={`flex size-9 items-center justify-center rounded-full text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:text-slate-300 ${
                                    isSelected
                                        ? 'bg-[#10B981] font-bold text-white hover:bg-emerald-700'
                                        : isToday
                                          ? 'text-emerald-800 ring-1 ring-emerald-300 hover:bg-emerald-50'
                                          : 'text-slate-700 hover:bg-blue-50'
                                }`}
                                disabled={isPast}
                                onClick={() => {
                                    onSelect(date);
                                }}
                                type="button"
                            >
                                {day}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
