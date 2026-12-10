import { execSync } from 'child_process';
try {
  execSync('git checkout components/StageTwoNeuralView.tsx');
  console.log('Restored!');
} catch (e) {
  console.log(e.toString());
}
