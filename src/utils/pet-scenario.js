import { sleep } from 'k6';
import { updatePet } from '../api/pet.api.js';

export function runPetUpdate(payload) {
  updatePet(payload);
  sleep(1);
}
