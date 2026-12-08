export type EmployeeRole = 'superadmin' | 'cashier' | 'doctor' | 'groomer';
export type EmployeeStatus = 'active' | 'inactive';
export type ShiftKey = 'morning' | 'afternoon' | 'night';

export type Employee = {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: EmployeeRole;
    shift: ShiftKey;
    status: EmployeeStatus;
};

export type EmployeeDraft = Omit<Employee, 'id'>;

export const EMPLOYEE_STORAGE_KEY = 'k4petcare-superadmin-employees';

export const ROLE_PREFIX: Record<EmployeeRole, string> = {
    superadmin: 'SA',
    cashier: 'KS',
    doctor: 'DR',
    groomer: 'GR',
};

export const ROLE_ORDER: EmployeeRole[] = [
    'superadmin',
    'cashier',
    'doctor',
    'groomer',
];

export const SHIFT_META: Record<ShiftKey, { label: string; range: string }> = {
    morning: { label: 'Shift Pagi', range: '07.00 - 15.00' },
    afternoon: { label: 'Shift Siang', range: '15.00 - 23.00' },
    night: { label: 'Shift Malam', range: '23.00 - 07.00' },
};

export const SHIFT_ORDER: ShiftKey[] = ['morning', 'afternoon', 'night'];

/**
 * Demo records are loaded when no employee data has been saved in this browser.
 */
export const INITIAL_EMPLOYEES: Employee[] = [
    {
        id: 'K4-SA-014',
        name: 'Rani Puspita',
        email: 'rani.puspita@k4petcare.id',
        phone: '0812-3456-7890',
        role: 'superadmin',
        shift: 'morning',
        status: 'active',
    },
    {
        id: 'K4-DR-003',
        name: 'drh. Ayu Lestari',
        email: 'ayu.lestari@k4petcare.id',
        phone: '0813-2211-4455',
        role: 'doctor',
        shift: 'morning',
        status: 'active',
    },
    {
        id: 'K4-KS-007',
        name: 'Bagas Nugroho',
        email: 'bagas.nugroho@k4petcare.id',
        phone: '0857-8899-1020',
        role: 'cashier',
        shift: 'morning',
        status: 'active',
    },
    {
        id: 'K4-GR-011',
        name: 'Sinta Maharani',
        email: 'sinta.maharani@k4petcare.id',
        phone: '0821-4455-7788',
        role: 'groomer',
        shift: 'afternoon',
        status: 'active',
    },
    {
        id: 'K4-DR-009',
        name: 'drh. Fajar Ramadhan',
        email: 'fajar.ramadhan@k4petcare.id',
        phone: '0811-2030-4050',
        role: 'doctor',
        shift: 'afternoon',
        status: 'active',
    },
    {
        id: 'K4-KS-016',
        name: 'Nadia Salsabila',
        email: 'nadia.salsabila@k4petcare.id',
        phone: '0896-1122-3344',
        role: 'cashier',
        shift: 'afternoon',
        status: 'inactive',
    },
    {
        id: 'K4-GR-021',
        name: 'Yuni Kartika',
        email: 'yuni.kartika@k4petcare.id',
        phone: '0878-5566-9911',
        role: 'groomer',
        shift: 'morning',
        status: 'active',
    },
    {
        id: 'K4-SA-018',
        name: 'Dimas Prayoga',
        email: 'dimas.prayoga@k4petcare.id',
        phone: '0819-3344-5566',
        role: 'superadmin',
        shift: 'afternoon',
        status: 'active',
    },
    {
        id: 'K4-DR-012',
        name: 'drh. Bimo Saputra',
        email: 'bimo.saputra@k4petcare.id',
        phone: '0812-7788-9900',
        role: 'doctor',
        shift: 'night',
        status: 'active',
    },
    {
        id: 'K4-KS-023',
        name: 'Rizky Ananda',
        email: '',
        phone: '0822-9090-1212',
        role: 'cashier',
        shift: 'night',
        status: 'inactive',
    },
    {
        id: 'K4-GR-005',
        name: 'Wulan Permatasari',
        email: 'wulan.permatasari@k4petcare.id',
        phone: '0813-6677-8899',
        role: 'groomer',
        shift: 'night',
        status: 'active',
    },
];

function isEmployee(value: unknown): value is Employee {
    if (!value || typeof value !== 'object') return false;
    const employee = value as Record<string, unknown>;

    return (
        typeof employee.id === 'string' &&
        typeof employee.name === 'string' &&
        typeof employee.email === 'string' &&
        typeof employee.phone === 'string' &&
        ROLE_ORDER.includes(employee.role as EmployeeRole) &&
        SHIFT_ORDER.includes(employee.shift as ShiftKey) &&
        (employee.status === 'active' || employee.status === 'inactive')
    );
}

export function readEmployees(): Employee[] {
    const saved = window.localStorage.getItem(EMPLOYEE_STORAGE_KEY);
    if (!saved) return INITIAL_EMPLOYEES;

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isEmployee)) {
        throw new Error('Data pegawai lokal tidak valid.');
    }
    return parsed;
}

export function saveEmployees(employees: Employee[]) {
    window.localStorage.setItem(
        EMPLOYEE_STORAGE_KEY,
        JSON.stringify(employees),
    );
}

export function createEmployeeId(employees: Employee[], role: EmployeeRole) {
    const prefix = ROLE_PREFIX[role];
    const pattern = new RegExp(`^K4-${prefix}-(\\d+)$`);
    const highest = employees.reduce((max, employee) => {
        const match = employee.id.match(pattern);
        return match ? Math.max(max, Number(match[1])) : max;
    }, 0);

    return `K4-${prefix}-${String(highest + 1).padStart(3, '0')}`;
}
