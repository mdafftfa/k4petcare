import { CustomerReservationPetPage } from '@/components/customer-reservation-pet-page';
import { useSearchParams } from '@/lib/navigation';

export default function Page() {
    const params = useSearchParams();

    return (
        <CustomerReservationPetPage
            petId={params.get('pet') ?? ''}
            serviceId={params.get('service') ?? ''}
        />
    );
}
