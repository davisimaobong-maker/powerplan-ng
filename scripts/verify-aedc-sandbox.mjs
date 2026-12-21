import { pathToFileURL } from 'node:url';
import { runSandboxCheck } from '../lib/vtpass-sandbox.mjs';
export { runSandboxCheck } from '../lib/vtpass-sandbox.mjs';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await runSandboxCheck(process.argv.slice(2), {
      env: process.env,
      onRequestId: id => console.error('Sandbox request ID for status checks: ' + id),
    });
    console.log(JSON.stringify(result));
    if (result.status === 'unknown-or-pending') process.exitCode = 2;
    else if (result.status !== 'verified' && result.status !== 'delivered') process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
