# AEDC prepaid sandbox check

PowerPlan's public demo stays on its built-in simulator. This local Node.js script checks VTpass's AEDC integration outside the browser, with no additional dependencies.

1. Create a [VTpass sandbox account](https://sandbox.vtpass.com/register). From its API Keys tab obtain the sandbox API key and secret key. See the [authentication guide](https://vtpass.com/documentation/authentication/).
2. Set the credentials as process environment variables named `VTPASS_SANDBOX_API_KEY` and `VTPASS_SANDBOX_SECRET_KEY`. If using a Node environment file, keep it outside the checkout. Keep credentials out of chat, the website bundle, and version control.
3. From the checkout run the following commands in order. The second command explicitly requests a single simulated ₦2,000 purchase on the documented fictional meter using the sandbox wallet. If the outcome is pending or unknown, run only the status command with the printed reference until the result is final.

```powershell
node scripts/verify-aedc-sandbox.mjs verify
node scripts/verify-aedc-sandbox.mjs vend --confirm-test
node scripts/verify-aedc-sandbox.mjs status REQUEST_ID
```

Add Node's environment-file option before the script name if using that method. The checker prints the provider result, reference, and units when available. It omits raw provider response bodies and avoids retrying a vend. See the [AEDC provider contract](https://vtpass.com/documentation/aedc-abuja-electricity-distribution-company-payment-api-2/) and [status codes](https://vtpass.com/documentation/response-codes/).

Real meter lookup needs separate written confirmation from VTpass or AEDC and a verification-only production credential. Keep test vending isolated. Preview any future web integration behind a server-side API with credentials, transaction state, and request validation kept off GitHub Pages.

## Website integration

The connected UI uses a fixed ₦2,000 top-up and the fictional VTpass meter. Meter verification sends only the test meter. A purchase takes a UUID and saves the provider reference before sending the top-up. The status endpoint uses that UUID to requery the original attempt. A response example is `{"status":"delivered","amount":2000,"unitsKWh":13.3}`. The API returns 400 for invalid input, 404 for an unknown attempt, 429 for request limits, and 503 if unavailable. The estimator uses the kWh returned by VTpass.

Deploy the Worker in `sandbox-api/` to an authorized Cloudflare Workers account. Configure the two `VTPASS_SANDBOX_*` names above as encrypted Worker secrets. Leave the Worker endpoint set to the VTpass sandbox. Verify the test meter and a single purchase, then set the GitHub Actions repository variable `NEXT_PUBLIC_VTPASS_SANDBOX_URL` to that Worker's HTTPS address and redeploy Pages. The Pages build uses the built-in simulator when the variable is unset. Removing the variable and rebuilding restores the simulator.

Run the server contract test with `node --test tests/vtpass-sandbox.test.mjs`.
