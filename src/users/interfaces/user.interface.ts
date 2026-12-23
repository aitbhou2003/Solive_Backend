import { Role } from "../../common/enums/role.enum.js";

export interface User {
  id: string;
  nom: string;
  email: string;
  passwordHash: string;
  role: Role;
}
