# Architecture

React/Vite browser client -> PHP API -> MySQL database.
React uses Axios and PHP session cookies. PHP owns authentication, validation, CRUD and deterministic appliance/bill calculations. The independent local Python Flask service provides forecasting, anomaly detection and recommendation endpoints. The application can operate its basic appliance analysis even if the Python service is not running.

## Limitations
- No physical smart meter is connected; live readings are simulated in the academic demonstration.
- Tariff calculation currently uses a configurable flat per-kWh rate. Real tariff slabs, fixed charges, taxes and subsidies must be configured for a particular utility.
- The AI service is implemented locally; its forecasting endpoint requires at least seven daily historical observations.
