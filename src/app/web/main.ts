// Punto de entrada del frontend. Solo arranca las pantallas de cada funcionalidad;
// la lógica de cada una vive en su propia carpeta (src/campaigns, src/donations, src/users…).
import { startCampaignView } from '../../campaigns/campaign.view.ts';

startCampaignView();