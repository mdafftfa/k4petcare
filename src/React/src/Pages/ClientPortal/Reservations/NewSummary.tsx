import { CustomerReservationSummaryPage } from '@/components/customer-reservation-summary-page';
import { useSearchParams } from '@/lib/navigation';

export default function Page() {
    const params = useSearchParams();

    return (
        <CustomerReservationSummaryPage
            date={params.get('date') ?? ''}
            petId={params.get('pet') ?? ''}
            serviceId={params.get('service') ?? ''}
            time={params.get('time') ?? ''}
        />
    );
}
