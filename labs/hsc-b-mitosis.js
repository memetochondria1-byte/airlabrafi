/* Dedicated entry module for hsc-b-mitosis. Apparatus geometry and experiment-specific motion are registered by this catalogue ID. */
import { mountExperimentLab } from '../experiment-lab.js?v=20261225-01?v=20261224-16';
const EXPERIMENT_ID = "hsc-b-mitosis";
export function mount(item) {
  if (!item || item.id !== EXPERIMENT_ID) throw new Error('Experiment route mismatch: expected ' + EXPERIMENT_ID);
  return mountExperimentLab(item);
}
