export type CustomerProfile = {
    fullName: string;
    email: string;
    avatar: string | null;
};

export const defaultCustomerProfile: CustomerProfile = {
    fullName: 'Alya Pratama',
    email: 'alya.pratama@example.com',
    avatar: null,
};

const storageKey = 'k4petcare-customer-profile';
const profileUpdatedEvent = 'k4petcare-customer-profile-updated';

export function readCustomerProfile(): CustomerProfile {
    try {
        const storedProfile = window.localStorage.getItem(storageKey);
        if (!storedProfile) return defaultCustomerProfile;

        const profile: unknown = JSON.parse(storedProfile);
        if (
            typeof profile !== 'object' ||
            profile === null ||
            Array.isArray(profile)
        ) {
            return defaultCustomerProfile;
        }

        const candidate = profile as Record<string, unknown>;
        const storedName =
            typeof candidate['fullName'] === 'string'
                ? candidate['fullName']
                : '';
        const storedEmail =
            typeof candidate['email'] === 'string' ? candidate['email'] : '';
        return {
            fullName:
                storedName.trim() && storedName !== 'Budi Santoso'
                    ? storedName
                    : defaultCustomerProfile.fullName,
            email:
                storedEmail.trim() && storedEmail !== 'budi.santoso@email.com'
                    ? storedEmail
                    : defaultCustomerProfile.email,
            avatar:
                typeof candidate['avatar'] === 'string'
                    ? candidate['avatar']
                    : null,
        };
    } catch {
        return defaultCustomerProfile;
    }
}

export function saveCustomerProfile(profile: CustomerProfile) {
    window.localStorage.setItem(storageKey, JSON.stringify(profile));
    window.dispatchEvent(new Event(profileUpdatedEvent));
}

export function subscribeToCustomerProfile(onUpdate: () => void) {
    window.addEventListener(profileUpdatedEvent, onUpdate);
    return () => window.removeEventListener(profileUpdatedEvent, onUpdate);
}
