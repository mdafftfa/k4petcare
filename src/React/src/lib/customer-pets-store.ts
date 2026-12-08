import type { NewPetProfile } from '@/components/add-pet-form';

let petProfiles: NewPetProfile[] = [];
const listeners = new Set<() => void>();

export function getCustomerPets() {
    return petProfiles;
}

export function subscribeToCustomerPets(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function addCustomerPet(pet: NewPetProfile) {
    petProfiles = [...petProfiles, pet];
    listeners.forEach((listener) => listener());
}

export function updateCustomerPet(updatedPet: NewPetProfile) {
    petProfiles = petProfiles.map((pet) =>
        pet.id === updatedPet.id ? updatedPet : pet,
    );
    listeners.forEach((listener) => listener());
}
