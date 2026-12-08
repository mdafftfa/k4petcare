import { CustomerReservationSchedulePage } from '@/components/customer-reservation-schedule-page';
import { useSearchParams } from '@/lib/navigation';

export default function Page() {
    const params = useSearchParams();

    return (
        <CustomerReservationSchedulePage
            initialDate={params.get('date') ?? ''}
            initialTime={params.get('time') ?? ''}
            petId={params.get('pet') ?? ''}
            serviceId={params.get('service') ?? ''}
        />
    );
}
