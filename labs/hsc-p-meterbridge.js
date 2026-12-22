/* Dedicated entry module for hsc-p-meterbridge. Apparatus geometry and experiment-specific motion are registered by this catalogue ID. */
import { mountExperimentLab } from '../experiment-lab.js';
const EXPERIMENT_ID = "hsc-p-meterbridge";
export function mount(item) {
  if (!item || item.id !== EXPERIMENT_ID) throw new Error('Experiment route mismatch: expected ' + EXPERIMENT_ID);
  return mountExperimentLab(item);
}
