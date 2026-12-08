import {
    Check,
    ChevronDown,
    PawPrint,
    Phone,
    Search,
    UserRound,
    X,
} from 'lucide-react';
import {
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type ChangeEvent,
    type KeyboardEvent,
} from 'react';

import { cn } from '@/lib/utils';

export type CustomerSearchPet = {
    id: string;
    name: string;
    species?: string;
};

export type CustomerSearchOption = {
    id: string;
    name: string;
    whatsapp?: string | null;
    pets?: CustomerSearchPet[];
};

export type CustomerSearchComboboxProps<
    TCustomer extends CustomerSearchOption,
> = {
    customers: TCustomer[];
    value?: TCustomer | null;
    onSelect: (customer: TCustomer) => void;
    onQueryChange?: (query: string) => void;
    placeholder?: string;
    label?: string;
    emptyMessage?: string;
    disabled?: boolean;
    className?: string;
    maxResults?: number;
};

function normalize(value: string) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('id-ID')
        .trim();
}

function normalizePhone(value: string) {
    return value.replace(/\D/g, '');
}

function getInitials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join('')
        .toLocaleUpperCase('id-ID');
}

export function CustomerSearchCombobox<TCustomer extends CustomerSearchOption>({
    customers,
    value,
    onSelect,
    onQueryChange,
    placeholder = 'Cari nama, No. WhatsApp, atau nama hewan...',
    label = 'Cari pelanggan',
    emptyMessage = 'Pelanggan tidak ditemukan.',
    disabled = false,
    className,
    maxResults = 8,
}: CustomerSearchComboboxProps<TCustomer>) {
    const generatedId = useId();
    const inputId = `${generatedId}-input`;
    const listboxId = `${generatedId}-listbox`;
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState(value?.name ?? '');
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    useEffect(() => {
        setQuery(value?.name ?? '');
    }, [value?.id, value?.name]);

    useEffect(() => {
        const handlePointerDown = (event: PointerEvent) => {
            if (
                event.target instanceof Node &&
                !rootRef.current?.contains(event.target)
            ) {
                setOpen(false);
                setActiveIndex(-1);
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        return () =>
            document.removeEventListener('pointerdown', handlePointerDown);
    }, []);

    const results = useMemo(() => {
        const normalizedQuery = normalize(query);
        const digits = normalizePhone(query);
        const filtered = normalizedQuery
            ? customers.filter((customer) => {
                  const matchesText = [
                      customer.name,
                      ...(customer.pets ?? []).map((pet) => pet.name),
                      ...(customer.pets ?? []).map((pet) => pet.species ?? ''),
                  ].some((field) => normalize(field).includes(normalizedQuery));
                  const matchesPhone =
                      digits.length > 0 &&
                      normalizePhone(customer.whatsapp ?? '').includes(digits);
                  return matchesText || matchesPhone;
              })
            : customers;

        return filtered.slice(0, Math.max(1, maxResults));
    }, [customers, maxResults, query]);

    const updateQuery = (nextQuery: string) => {
        setQuery(nextQuery);
        setOpen(true);
        setActiveIndex(-1);
        onQueryChange?.(nextQuery);
    };

    const choose = (customer: TCustomer) => {
        onSelect(customer);
        setQuery(customer.name);
        setOpen(false);
        setActiveIndex(-1);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        updateQuery(event.target.value);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            setActiveIndex((current) =>
                results.length === 0 ? -1 : (current + 1) % results.length,
            );
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            setActiveIndex((current) =>
                results.length === 0
                    ? -1
                    : current <= 0
                      ? results.length - 1
                      : current - 1,
            );
            return;
        }

        if (event.key === 'Enter' && open) {
            if (activeIndex >= 0 && results[activeIndex]) {
                event.preventDefault();
                choose(results[activeIndex]);
            } else if (results.length === 1) {
                event.preventDefault();
                choose(results[0]);
            }
            return;
        }

        if (event.key === 'Escape' && open) {
            event.preventDefault();
            setOpen(false);
            setActiveIndex(-1);
        }
    };

    return (
        <div ref={rootRef} className={cn('relative w-full', className)}>
            <label
                htmlFor={inputId}
                className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
                {label}
            </label>

            <div className="relative">
                <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                />
                <input
                    ref={inputRef}
                    id={inputId}
                    type="text"
                    role="combobox"
                    value={query}
                    disabled={disabled}
                    autoComplete="off"
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls={listboxId}
                    aria-activedescendant={
                        open && activeIndex >= 0
                            ? `${listboxId}-option-${activeIndex}`
                            : undefined
                    }
                    placeholder={placeholder}
                    onFocus={() => setOpen(true)}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-16 pl-9 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:bg-slate-50"
                />
                {query ? (
                    <button
                        type="button"
                        disabled={disabled}
                        aria-label="Hapus pencarian pelanggan"
                        onClick={() => {
                            updateQuery('');
                            inputRef.current?.focus();
                        }}
                        className="absolute top-1/2 right-8 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none"
                    >
                        <X className="size-3.5" aria-hidden="true" />
                    </button>
                ) : null}
                <ChevronDown
                    className={cn(
                        'pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400 transition-transform',
                        open && 'rotate-180',
                    )}
                    aria-hidden="true"
                />
            </div>

            {open && !disabled ? (
                <ul
                    id={listboxId}
                    role="listbox"
                    aria-label="Hasil pencarian pelanggan"
                    className="absolute inset-x-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10"
                >
                    {results.length > 0 ? (
                        results.map((customer, index) => {
                            const selected = value?.id === customer.id;
                            const active = activeIndex === index;
                            return (
                                <li
                                    key={customer.id}
                                    id={`${listboxId}-option-${index}`}
                                    role="option"
                                    aria-selected={selected}
                                    className={cn(
                                        'flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2.5 transition-colors outline-none',
                                        active
                                            ? 'bg-emerald-50'
                                            : selected
                                              ? 'bg-slate-50'
                                              : 'hover:bg-slate-50',
                                    )}
                                    onMouseDown={(event) =>
                                        event.preventDefault()
                                    }
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => choose(customer)}
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">
                                        {getInitials(customer.name) || (
                                            <UserRound
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold text-slate-900">
                                            {customer.name}
                                        </span>
                                        <span className="mt-0.5 flex min-w-0 items-center gap-1 text-[11px] text-slate-500">
                                            <Phone
                                                className="size-3 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <span className="truncate">
                                                {customer.whatsapp?.trim() ||
                                                    'Nomor WhatsApp belum tersedia'}
                                            </span>
                                        </span>
                                        {(customer.pets?.length ?? 0) > 0 ? (
                                            <span className="mt-1 flex min-w-0 items-center gap-1 text-[10px] text-slate-500">
                                                <PawPrint
                                                    className="size-3 shrink-0 text-slate-400"
                                                    aria-hidden="true"
                                                />
                                                <span className="truncate">
                                                    {customer.pets
                                                        ?.map((pet) =>
                                                            pet.species
                                                                ? `${pet.name} · ${pet.species}`
                                                                : pet.name,
                                                        )
                                                        .join(', ')}
                                                </span>
                                            </span>
                                        ) : null}
                                    </span>
                                    {selected ? (
                                        <Check
                                            className="mt-1 size-4 shrink-0 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                    ) : null}
                                </li>
                            );
                        })
                    ) : (
                        <li
                            role="option"
                            aria-selected="false"
                            className="px-3 py-6 text-center"
                        >
                            <p className="text-xs font-semibold text-slate-700">
                                {emptyMessage}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-500">
                                Cari dengan nama pelanggan, nomor WhatsApp, atau
                                nama hewan.
                            </p>
                        </li>
                    )}
                    {results.length > 0 && results.length < customers.length ? (
                        <li className="border-t border-slate-100 px-2.5 py-1.5 text-[10px] text-slate-400">
                            Menampilkan {results.length} dari {customers.length}{' '}
                            pelanggan. Tambahkan kata kunci untuk mempersempit
                            hasil.
                        </li>
                    ) : null}
                </ul>
            ) : null}
        </div>
    );
}
