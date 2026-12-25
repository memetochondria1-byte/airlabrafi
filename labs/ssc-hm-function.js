/* Dedicated entry module for ssc-hm-function.
 * Apparatus geometry and experiment-specific motion are registered in experiment-lab.js.
 * This file pins the route to one catalogue ID so unrelated experiments cannot be mounted here.
 */
import { mountExperimentLab } from '../experiment-lab.js?v=20261225-01';

const EXPERIMENT_ID = "ssc-hm-function";
export function mount(item) {
  if (!item || item.id !== EXPERIMENT_ID) {
    throw new Error('Experiment route mismatch: expected ' + EXPERIMENT_ID);
  }
  return mountExperimentLab(item);
}
