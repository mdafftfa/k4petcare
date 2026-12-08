import { CustomerEditPetPage } from '@/components/customer-edit-pet-page';

export default function Page({ petId }: { petId: string }) {
    return <CustomerEditPetPage petId={petId} />;
}
