import { donationApi } from './donation.api.ts';

export function startDonationView(): void {
    const form = document.getElementById('donation-form') as HTMLFormElement | null;
    const amountInput = document.getElementById('donation-amount') as HTMLInputElement | null;
    const nameInput = document.getElementById('donor-name') as HTMLInputElement | null;
    const errorP = document.getElementById('donation-error');

    if (form && amountInput && nameInput) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (errorP) errorP.textContent = '';
            try {
                await donationApi.create({
                    campaignId: 1, // Ajusta según la campaña activa en tu pantalla
                    amount: parseFloat(amountInput.value),
                    donorName: nameInput.value,
                });
                form.reset();
                alert('¡Donación registrada con éxito!');
            } catch (err) {
                if (errorP) errorP.textContent = err instanceof Error ? err.message : 'Error al donar';
            }
        });
    }
}