# Testing checklist

Before demonstration:
- [ ] Import SQL successfully in phpMyAdmin.
- [ ] Confirm PHP PDO MySQL extension is enabled.
- [ ] Confirm API database connection.
- [ ] Register and log in.
- [ ] Add, edit and delete an appliance.
- [ ] Verify daily kWh = W × hours × quantity / 1000.
- [ ] Verify monthly kWh = daily kWh × 30.
- [ ] Verify estimated bill = monthly kWh × configured flat tariff.
- [ ] Save a budget and threshold.
- [ ] Run Python `/health`.
- [ ] Confirm forecast rejects fewer than seven readings.
- [ ] Confirm CSV report downloads.
- [ ] Test on mobile-sized browser.

This checklist is provided for execution by the project team; it is not a claim that tests have been run on the recipient's machine.
