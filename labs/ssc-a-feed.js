/* Dedicated entry module for ssc-a-feed. Apparatus geometry and experiment-specific motion are registered by this catalogue ID. */
import { mountExperimentLab } from '../experiment-lab.js';
const EXPERIMENT_ID = "ssc-a-feed";
export function mount(item) {
  if (!item || item.id !== EXPERIMENT_ID) throw new Error('Experiment route mismatch: expected ' + EXPERIMENT_ID);
  return mountExperimentLab(item);
}
