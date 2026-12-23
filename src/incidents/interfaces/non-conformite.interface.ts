import { IncidentGravite } from '../../common/enums/incident-gravite.enum.js';
import { NonConformiteStatus } from '../../common/enums/non-conformite-status.enum.js';

export interface NonConformite {
  id: string;
  chantierId: string;
  auteurId: string;
  description: string;
  gravite: IncidentGravite;
  status: NonConformiteStatus;
  dateDeclaration: string;
  commentaireCloture?: string;
}
