import { ChantierStatus } from '../../common/enums/chantier-status.enum.js';

export interface Chantier {
  id: string;
  nom: string;
  ville: string;
  status: ChantierStatus;
  dateDebut: string;
  dateFin: string;
  chefId?: string;
  avancement: number;
}
