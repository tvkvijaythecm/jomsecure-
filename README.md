# Secure+ preview

Open SecurePlus-Premium.html for the offline demo. Select Car or Motorcycle, choose a vehicle and use the sample button. WXJ5719 is based on the screenshot. RM12,000 is the example sum insured, reused as a placeholder valuation. BJK1234 and its valuation are illustrative. No owner identity is retrieved. Checkout simulates a purchase in browser storage. Use test data.

## Local provider testing

Run python3 server.py and open http://127.0.0.1:4190/ on the same computer. It serves the demo until REGCHECK_USERNAME is set in the server environment. The live mode posts the plate to [CheckMalaysia](https://www.regcheck.org.uk/api/reg.asmx?op=CheckMalaysia) and consumes vehicleJson using the [Malaysia documentation](https://www.vehicleapi.com.my/data/doc.aspx). Each request may consume credits. Use only authorised test plates. Confirm motorcycle support with the provider before setting REGCHECK_MOTORCYCLE_CONFIRMED=yes.

To auto-fill market values, set VALUATIONS_CSV to the local path of a current licensed valuation file with columns kind,nvic,registration_year,market_value_rm. Use car or motorcycle, the exact NVIC, four-digit registration year and numeric RM amount. The server accepts one exact match only. Update your file when the source refreshes. Confirm mapping, vehicle variant, location and year definitions with your data partner. Do not substitute a manufacture year or an insured sum for a live valuation.

[RedBook Malaysia](https://www.redbook.com.my/products/insurance/) offers commercial pricing services for cars. [ISM ABI](https://www.ism.net.my/) provides vehicle values. No proprietary dataset or commercial valuation API credentials are included. Neither source has been confirmed for motorcycle pricing or direct NVIC matching. The CSV format is local to this demo.

Live mode deliberately omits ownership and policy details pending an authenticated and authorised insurance service. Do not expose this local test server to the internet. Production requires authentication, rate limiting, access controls, consent, protected storage, insurer pricing and provider testing. The downloadable HTML contains Magnific source links under Photo credits. Verify asset licences before commercial release. The logo is a recreation. Replace the six entries in slides and their embeddedPhotos data for final campaigns.
