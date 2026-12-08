export type EmployeeRole = 'superadmin' | 'cashier' | 'doctor' | 'groomer';
export type EmployeeShift = 'morning' | 'afternoon' | 'night';
export type EmployeeStatus = 'active' | 'inactive';

export interface Employee {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: EmployeeRole;
    shift: EmployeeShift;
    status: EmployeeStatus;
}

export type PetSpecies = 'Kucing' | 'Anjing' | 'Kelinci' | 'Burung' | 'Lainnya';

export interface ClientPet {
    id: string;
    name: string;
    species: PetSpecies;
    breed: string;
    age?: string;
    weightKg?: number;
    allergies?: string[];
    photoUrl?: string;
}

export interface ClientCustomer {
    id: string;
    name: string;
    whatsapp: string;
    email: string | null;
    membership: 'Gold' | 'Silver' | null;
    pets: ClientPet[];
}

export type ReservationService = 'medical' | 'grooming' | 'pet_hotel';
export type ReservationStatus =
    | 'pending'
    | 'confirmed'
    | 'checked_in'
    | 'in_progress'
    | 'completed'
    | 'cancelled';

export interface ClientReservation {
    id: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    petId: string;
    petName: string;
    petSpecies: PetSpecies;
    petBreed: string;
    service: ReservationService;
    serviceName: string;
    scheduledAt: string;
    durationMinutes: number;
    status: ReservationStatus;
    notes?: string;
    source: 'k4petcare-client' | 'employee-portal';
}

export type DoctorQueueStatus = 'waiting' | 'examining' | 'completed';
export type PatientUrgency = 'regular' | 'urgent' | 'emergency';

export interface DoctorQueuePatient {
    id: string;
    reservationId?: string;
    petId: string;
    petName: string;
    species: PetSpecies;
    breed: string;
    age: string;
    gender: 'Jantan' | 'Betina';
    weightKg: number;
    temperatureCelsius: number;
    heartRateBpm?: number;
    allergies: string[];
    ownerName: string;
    ownerPhone: string;
    appointmentAt: string;
    urgency: PatientUrgency;
    status: DoctorQueueStatus;
    complaint: string;
    assignedDoctorId?: string;
}

export type GroomingStatus = 'pending' | 'in_progress' | 'completed';

export interface GroomingQueueOrder {
    id: string;
    reservationId: string;
    customerId: string;
    petId: string;
    petName: string;
    petSpecies: PetSpecies;
    petBreed: string;
    petPhotoUrl?: string;
    packageName: string;
    packageDurationMinutes: number;
    ownerName: string;
    ownerPhone: string;
    ownerNote: string;
    groomerId: string;
    groomerName: string;
    scheduledAt: string;
    status: GroomingStatus;
    startedAt?: string;
    completedAt?: string;
    beforePhotoUrl?: string;
    afterPhotoUrl?: string;
}

export type InventoryCategory = 'food' | 'health' | 'care' | 'accessories';

export interface InventoryProduct {
    id: string;
    catalogId: string;
    sku: string;
    batch: string;
    name: string;
    category: InventoryCategory;
    price: number;
    stock: number;
    lowStockThreshold: number;
    unit: string;
    imageUrl?: string;
    imageAlt?: string;
    expiryDate?: string;
    supplier?: string;
}

export type MidtransPaymentStatus =
    'settlement' | 'pending' | 'expire' | 'cancel';
export type MidtransPaymentChannel =
    'qris' | 'gopay' | 'shopeepay' | 'bank_transfer' | 'credit_card';

export interface MidtransTransaction {
    id: string;
    midtransTransactionId: string;
    orderId: string;
    customerId?: string;
    customerName: string;
    petName: string;
    itemSummary: string;
    channel: MidtransPaymentChannel;
    amount: number;
    status: MidtransPaymentStatus;
    createdAt: string;
    settledAt?: string;
    virtualAccount?: string;
    source: 'online' | 'pos';
}

export interface MedicalPrescription {
    medicineName: string;
    quantity: string;
    instructions: string;
}

export interface MedicalRecord {
    id: string;
    patientId: string;
    petId: string;
    petName: string;
    ownerName: string;
    ownerPhone: string;
    examinedAt: string;
    doctorId: string;
    doctorName: string;
    diagnosis: string;
    temperatureCelsius: number;
    weightKg: number;
    heartRateBpm: number;
    treatments: string[];
    prescriptions: MedicalPrescription[];
    notes: string;
    followUpAt?: string;
}

export const MOCK_EMPLOYEES: Employee[] = [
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
        id: 'K4-GR-021',
        name: 'Yuni Kartika',
        email: 'yuni.kartika@k4petcare.id',
        phone: '0878-5566-9911',
        role: 'groomer',
        shift: 'morning',
        status: 'active',
    },
];

export const MOCK_CLIENT_CUSTOMERS: ClientCustomer[] = [
    {
        id: 'cust-budi',
        name: 'Budi Santoso',
        whatsapp: '0812-3456-7890',
        email: 'budi.santoso@example.com',
        membership: 'Gold',
        pets: [
            {
                id: 'pet-mochi',
                name: 'Mochi',
                species: 'Kucing',
                breed: 'Persian Blue',
                age: '2 Tahun 4 Bulan',
                weightKg: 3.2,
                allergies: [],
                photoUrl:
                    'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=320&h=320&q=70',
            },
        ],
    },
    {
        id: 'cust-siti',
        name: 'Siti Rahma',
        whatsapp: '0819-8765-4321',
        email: 'siti.rahma@example.com',
        membership: 'Silver',
        pets: [
            {
                id: 'pet-bella',
                name: 'Bella',
                species: 'Anjing',
                breed: 'Golden Retriever',
                age: '3 Tahun 1 Bulan',
                weightKg: 24.5,
                allergies: ['Alergi Amoxicillin / Penicillin'],
                photoUrl:
                    'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=320&h=320&q=70',
            },
        ],
    },
    {
        id: 'cust-dewi',
        name: 'Dewi Lestari',
        whatsapp: '0856-1122-3344',
        email: 'dewi.lestari@example.com',
        membership: null,
        pets: [
            {
                id: 'pet-kiko',
                name: 'Kiko',
                species: 'Kelinci',
                breed: 'Angora',
                age: '10 Bulan',
                weightKg: 1.8,
                allergies: [],
                photoUrl:
                    'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=320&h=320&q=70',
            },
        ],
    },
    {
        id: 'cust-rudi',
        name: 'Rudi Hadi',
        whatsapp: '0877-5566-7788',
        email: 'rudi.hadi@example.com',
        membership: 'Gold',
        pets: [
            {
                id: 'pet-gery',
                name: 'Gery',
                species: 'Kucing',
                breed: 'British Shorthair',
                age: '4 Tahun',
                weightKg: 4.6,
                allergies: ['Hipersensitif Ivermectin'],
                photoUrl:
                    'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=320&h=320&q=70',
            },
        ],
    },
    {
        id: 'cust-maya',
        name: 'Maya Anggraini',
        whatsapp: '0813-4455-6677',
        email: 'maya.anggraini@example.com',
        membership: 'Silver',
        pets: [
            {
                id: 'pet-coco',
                name: 'Coco',
                species: 'Anjing',
                breed: 'Toy Poodle',
                age: '2 Tahun',
                weightKg: 5.1,
                allergies: [],
                photoUrl:
                    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=320&h=320&q=70',
            },
        ],
    },
];

export const MOCK_CLIENT_RESERVATIONS: ClientReservation[] = [
    {
        id: 'RES-20261101-1042',
        customerId: 'cust-budi',
        customerName: 'Budi Santoso',
        customerPhone: '0812-3456-7890',
        petId: 'pet-mochi',
        petName: 'Mochi',
        petSpecies: 'Kucing',
        petBreed: 'Persian Blue',
        service: 'medical',
        serviceName: 'Pemeriksaan Dokter Umum',
        scheduledAt: '2026-11-01T09:00:00+07:00',
        durationMinutes: 30,
        status: 'checked_in',
        notes: 'Nafsu makan menurun sejak kemarin.',
        source: 'k4petcare-client',
    },
    {
        id: 'RES-20261101-1043',
        customerId: 'cust-siti',
        customerName: 'Siti Rahma',
        customerPhone: '0819-8765-4321',
        petId: 'pet-bella',
        petName: 'Bella',
        petSpecies: 'Anjing',
        petBreed: 'Golden Retriever',
        service: 'medical',
        serviceName: 'Konsultasi Dokter Hewan',
        scheduledAt: '2026-11-01T09:30:00+07:00',
        durationMinutes: 45,
        status: 'confirmed',
        notes: 'Mohon cek reaksi alergi obat sebelum pemberian resep.',
        source: 'k4petcare-client',
    },
    {
        id: 'RES-20261101-1088',
        customerId: 'cust-rudi',
        customerName: 'Rudi Hadi',
        customerPhone: '0877-5566-7788',
        petId: 'pet-gery',
        petName: 'Gery',
        petSpecies: 'Kucing',
        petBreed: 'British Shorthair',
        service: 'grooming',
        serviceName: 'Medicated Bath',
        scheduledAt: '2026-11-01T08:30:00+07:00',
        durationMinutes: 70,
        status: 'in_progress',
        notes: 'Gunakan sampo medis sesuai arahan dokter.',
        source: 'k4petcare-client',
    },
    {
        id: 'RES-20261101-1091',
        customerId: 'cust-maya',
        customerName: 'Maya Anggraini',
        customerPhone: '0813-4455-6677',
        petId: 'pet-coco',
        petName: 'Coco',
        petSpecies: 'Anjing',
        petBreed: 'Toy Poodle',
        service: 'grooming',
        serviceName: 'Full Grooming + Styling',
        scheduledAt: '2026-11-01T13:00:00+07:00',
        durationMinutes: 120,
        status: 'pending',
        notes: 'Asian fusion cut, telinga dibiarkan agak panjang.',
        source: 'k4petcare-client',
    },
];

export const MOCK_DOCTOR_QUEUE: DoctorQueuePatient[] = [
    {
        id: 'REG-2061',
        reservationId: 'RES-20261101-1042',
        petId: 'pet-mochi',
        petName: 'Mochi',
        species: 'Kucing',
        breed: 'Persian Blue',
        age: '2 Tahun 4 Bulan',
        gender: 'Jantan',
        weightKg: 3.2,
        temperatureCelsius: 38.9,
        heartRateBpm: 142,
        allergies: [],
        ownerName: 'Budi Santoso',
        ownerPhone: '0812-3456-7890',
        appointmentAt: '2026-11-01T09:00:00+07:00',
        urgency: 'regular',
        status: 'waiting',
        complaint: 'Nafsu makan menurun sejak kemarin dan tampak lebih lesu.',
        assignedDoctorId: 'K4-DR-003',
    },
    {
        id: 'EMR-2062',
        reservationId: 'RES-20261101-1043',
        petId: 'pet-bella',
        petName: 'Bella',
        species: 'Anjing',
        breed: 'Golden Retriever',
        age: '3 Tahun 1 Bulan',
        gender: 'Betina',
        weightKg: 24.5,
        temperatureCelsius: 39.5,
        heartRateBpm: 110,
        allergies: ['Amoxicillin', 'Penicillin'],
        ownerName: 'Siti Rahma',
        ownerPhone: '0819-8765-4321',
        appointmentAt: '2026-11-01T09:30:00+07:00',
        urgency: 'emergency',
        status: 'waiting',
        complaint:
            'Muntah berulang setelah menelan potongan mainan; perlu pemeriksaan segera.',
        assignedDoctorId: 'K4-DR-003',
    },
    {
        id: 'REG-2063',
        petId: 'pet-kiko',
        petName: 'Kiko',
        species: 'Kelinci',
        breed: 'Angora',
        age: '10 Bulan',
        gender: 'Jantan',
        weightKg: 1.8,
        temperatureCelsius: 38.2,
        heartRateBpm: 240,
        allergies: [],
        ownerName: 'Dewi Lestari',
        ownerPhone: '0856-1122-3344',
        appointmentAt: '2026-11-01T09:45:00+07:00',
        urgency: 'urgent',
        status: 'examining',
        complaint: 'Gatal di area telinga dengan kemerahan dan kulit bersisik.',
        assignedDoctorId: 'K4-DR-009',
    },
];

export const MOCK_GROOMING_QUEUE: GroomingQueueOrder[] = [
    {
        id: 'GRM-3101',
        reservationId: 'RES-20261101-1001',
        customerId: 'cust-budi',
        petId: 'pet-mochi',
        petName: 'Mochi',
        petSpecies: 'Kucing',
        petBreed: 'Persian Blue',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=240&h=240&q=70',
        packageName: 'Full Grooming Cat',
        packageDurationMinutes: 90,
        ownerName: 'Budi Santoso',
        ownerPhone: '0812-3456-7890',
        ownerNote: 'Takut suara hair dryer, keringkan dengan handuk dahulu.',
        groomerId: 'K4-GR-011',
        groomerName: 'Sinta Maharani',
        scheduledAt: '2026-11-01T09:00:00+07:00',
        status: 'pending',
    },
    {
        id: 'GRM-3105',
        reservationId: 'RES-20261101-1088',
        customerId: 'cust-rudi',
        petId: 'pet-gery',
        petName: 'Gery',
        petSpecies: 'Kucing',
        petBreed: 'British Shorthair',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=240&h=240&q=70',
        packageName: 'Medicated Bath (Flea Treatment)',
        packageDurationMinutes: 70,
        ownerName: 'Rudi Hadi',
        ownerPhone: '0877-5566-7788',
        ownerNote: 'Sedang perawatan kutu; gunakan sampo medis.',
        groomerId: 'K4-GR-011',
        groomerName: 'Sinta Maharani',
        scheduledAt: '2026-11-01T08:30:00+07:00',
        status: 'in_progress',
        startedAt: '2026-11-01T08:45:00+07:00',
    },
    {
        id: 'GRM-3107',
        reservationId: 'RES-20261101-0997',
        customerId: 'cust-maya',
        petId: 'pet-coco',
        petName: 'Coco',
        petSpecies: 'Anjing',
        petBreed: 'Toy Poodle',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=240&h=240&q=70',
        packageName: 'Full Grooming + Styling',
        packageDurationMinutes: 120,
        ownerName: 'Maya Anggraini',
        ownerPhone: '0813-4455-6677',
        ownerNote: 'Asian fusion cut; bagian telinga dibiarkan agak panjang.',
        groomerId: 'K4-GR-021',
        groomerName: 'Yuni Kartika',
        scheduledAt: '2026-11-01T08:00:00+07:00',
        status: 'completed',
        startedAt: '2026-11-01T08:05:00+07:00',
        completedAt: '2026-11-01T09:55:00+07:00',
        beforePhotoUrl:
            'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&h=400&q=70',
        afterPhotoUrl:
            'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&h=400&q=70',
    },
];

export const MOCK_INVENTORY_PRODUCTS: InventoryProduct[] = [
    {
        id: 'prod-cat-food',
        catalogId: 'cat-food',
        sku: 'K4-PS-001',
        batch: 'BT-2610-A',
        name: 'Royal Canin Adult Cat 1.5kg',
        category: 'food',
        price: 185000,
        stock: 18,
        lowStockThreshold: 5,
        unit: 'pack',
        imageUrl:
            'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=600&q=80',
        imageAlt: 'Makanan kucing',
        expiryDate: '2027-08-31',
        supplier: 'PT Nutrisi Satwa Sejahtera',
    },
    {
        id: 'prod-shampoo',
        catalogId: 'pet-shampoo',
        sku: 'K4-PS-002',
        batch: 'BT-2609-C',
        name: 'Sampo Lembut Oatmeal',
        category: 'care',
        price: 65000,
        stock: 4,
        lowStockThreshold: 5,
        unit: 'botol',
        imageUrl:
            'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=600&q=80',
        imageAlt: 'Sampo perawatan hewan',
        expiryDate: '2027-04-30',
        supplier: 'CV PetCare Supply',
    },
    {
        id: 'prod-vitamin',
        catalogId: 'vitamin',
        sku: 'K4-PS-004',
        batch: 'BT-2608-D',
        name: 'Vitamin Harian Anabul',
        category: 'health',
        price: 78000,
        stock: 0,
        lowStockThreshold: 5,
        unit: 'botol',
        expiryDate: '2027-02-28',
        supplier: 'PT Farma Vet Indonesia',
    },
    {
        id: 'prod-brush',
        catalogId: 'brush',
        sku: 'K4-PS-006',
        batch: 'BT-2607-A',
        name: 'Sisir Grooming Anti Kusut',
        category: 'accessories',
        price: 54000,
        stock: 3,
        lowStockThreshold: 5,
        unit: 'pcs',
        supplier: 'CV PetCare Supply',
    },
];

export const MOCK_MIDTRANS_TRANSACTIONS: MidtransTransaction[] = [
    {
        id: 'K4-ONL-8825',
        midtransTransactionId: 'b7c1f0a4-9d21',
        orderId: 'ORD-20261101-8825',
        customerId: 'cust-dewi',
        customerName: 'Dewi Lestari',
        petName: 'Kiko · Kelinci',
        itemSummary: 'Bunny Spa & Nail Trim',
        channel: 'shopeepay',
        amount: 125000,
        status: 'pending',
        createdAt: '2026-11-01T10:12:00+07:00',
        source: 'online',
    },
    {
        id: 'K4-ONL-8824',
        midtransTransactionId: 'e42d81bb-3f07',
        orderId: 'ORD-20261101-8824',
        customerName: 'Siti Rahma',
        petName: 'Bella · Anjing',
        itemSummary: 'Produk perawatan dan vitamin',
        channel: 'bank_transfer',
        amount: 243000,
        status: 'pending',
        createdAt: '2026-11-01T10:03:00+07:00',
        virtualAccount: '8830 1122 4455',
        source: 'online',
    },
    {
        id: 'K4-ONL-8823',
        midtransTransactionId: '9a55c3d1-77e8',
        orderId: 'ORD-20261101-8823',
        customerName: 'Maya Anggraini',
        petName: 'Coco · Anjing',
        itemSummary: 'Grooming Lengkap',
        channel: 'gopay',
        amount: 150000,
        status: 'settlement',
        createdAt: '2026-11-01T09:41:00+07:00',
        settledAt: '2026-11-01T09:41:18+07:00',
        source: 'online',
    },
    {
        id: 'K4-ONL-8822',
        midtransTransactionId: '3d9072ef-1b64',
        orderId: 'ORD-20261101-8822',
        customerName: 'Budi Santoso',
        petName: 'Mochi · Kucing',
        itemSummary: 'Konsultasi dokter dan pemeriksaan',
        channel: 'qris',
        amount: 250000,
        status: 'settlement',
        createdAt: '2026-11-01T09:26:00+07:00',
        settledAt: '2026-11-01T09:26:32+07:00',
        source: 'online',
    },
];

export const MOCK_MEDICAL_RECORDS: MedicalRecord[] = [
    {
        id: 'REC-20261101-2061',
        patientId: 'REG-2061',
        petId: 'pet-mochi',
        petName: 'Mochi',
        ownerName: 'Budi Santoso',
        ownerPhone: '0812-3456-7890',
        examinedAt: '2026-11-01T09:15:00+07:00',
        doctorId: 'K4-DR-003',
        doctorName: 'drh. Ayu Lestari',
        diagnosis: 'Gastritis ringan',
        temperatureCelsius: 38.9,
        weightKg: 3.2,
        heartRateBpm: 142,
        treatments: ['Pemeriksaan fisik', 'Terapi cairan oral'],
        prescriptions: [
            {
                medicineName: 'GastroCare Suspension',
                quantity: '1 botol',
                instructions:
                    'Berikan 1 ml dua kali sehari sesudah makan selama 5 hari.',
            },
        ],
        notes: 'Nafsu makan menurun sejak kemarin. Pantau asupan air dan berikan makanan lunak.',
        followUpAt: '2026-11-08T09:00:00+07:00',
    },
    {
        id: 'REC-20261015-1044',
        patientId: 'REG-2063',
        petId: 'pet-kiko',
        petName: 'Kiko',
        ownerName: 'Dewi Lestari',
        ownerPhone: '0856-1122-3344',
        examinedAt: '2026-10-15T10:20:00+07:00',
        doctorId: 'K4-DR-009',
        doctorName: 'drh. Fajar Ramadhan',
        diagnosis: 'Otitis eksterna ringan',
        temperatureCelsius: 38.5,
        weightKg: 1.6,
        heartRateBpm: 238,
        treatments: ['Pembersihan daun telinga', 'Aplikasi obat topikal'],
        prescriptions: [
            {
                medicineName: 'Salep Scadix Kelinci',
                quantity: '1 tube',
                instructions:
                    'Oles tipis pada area yang iritasi dua kali sehari.',
            },
        ],
        notes: 'Hindari menekan telinga saat membersihkan. Evaluasi kembali bila gatal berlanjut.',
        followUpAt: '2026-10-29T10:00:00+07:00',
    },
    {
        id: 'REC-20260804-1112',
        patientId: 'EMR-2062',
        petId: 'pet-bella',
        petName: 'Bella',
        ownerName: 'Siti Rahma',
        ownerPhone: '0819-8765-4321',
        examinedAt: '2026-08-04T11:10:00+07:00',
        doctorId: 'K4-DR-003',
        doctorName: 'drh. Ayu Lestari',
        diagnosis: 'Dermatitis alergi pinjal',
        temperatureCelsius: 39.1,
        weightKg: 23.8,
        heartRateBpm: 110,
        treatments: ['Mandi kutu medikasi antiseptik', 'Pemeriksaan kulit'],
        prescriptions: [
            {
                medicineName: 'Apoquel 16mg',
                quantity: '10 tablet',
                instructions:
                    'Berikan setengah tablet dua kali sehari sesudah makan.',
            },
        ],
        notes: 'Catat riwayat alergi Amoxicillin/Penicillin dan informasikan sebelum terapi baru.',
        followUpAt: '2026-08-11T11:00:00+07:00',
    },
];

export const ADMIN_MOCK_DATA = {
    employees: MOCK_EMPLOYEES,
    customers: MOCK_CLIENT_CUSTOMERS,
    reservations: MOCK_CLIENT_RESERVATIONS,
    doctorQueue: MOCK_DOCTOR_QUEUE,
    groomingQueue: MOCK_GROOMING_QUEUE,
    inventory: MOCK_INVENTORY_PRODUCTS,
    midtransTransactions: MOCK_MIDTRANS_TRANSACTIONS,
    medicalRecords: MOCK_MEDICAL_RECORDS,
} as const;
