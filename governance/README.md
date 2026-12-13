# Responsible AI Governance Kit

Supporting documents for LinkLab review and for IRB conversations. RoboVeil has two layers: a device-agnostic Core Privacy Gateway (`roboveil/`) and thin device adapters. Reachy Mini plus Dio's LLM dashboard is Adapter #1 (see `DIO_DASHBOARD_INTEGRATION_PLAN.md`). This kit is not legal advice and is not an approved IRB protocol. It is unpaid, open-source student research (Apache 2.0).

Confirmed LinkLab setup (from Dr. Jaime Banks, November 2026): three Reachy Mini Wireless units, choreographed and supported from Dio's laptop, plus a dashboard Dio built for LLM connections. The lab also has an original Reachy on a dedicated computer that has not been set up or used in many months; that platform is out of scope.

| Document | Use |
| --- | --- |
| [NIST_AI_RMF_RISK_REGISTER.md](NIST_AI_RMF_RISK_REGISTER.md) | Govern, Map, Measure, Manage risks for RoboVeil on Reachy Mini Wireless |
| [SYSTEM_MODEL_CARD.md](SYSTEM_MODEL_CARD.md) | Components, intended use, limits, and a data-flow and retention table for Dr. Banks and IRB |
| [PRIVACY_EVAL_REPORT.md](PRIVACY_EVAL_REPORT.md) | Measured results from the 23 November 2026 box run, plus what is still unmeasured and how to extend the report |
| [DIO_DASHBOARD_INTEGRATION_PLAN.md](DIO_DASHBOARD_INTEGRATION_PLAN.md) | Three non-disruptive ways to sit beside Dio's LLM dashboard, and a five-question discovery checklist |

Publication of any human-subjects work requires IRB approval and a faculty sponsor. Dr. Banks is open to coordinating. Phase 1 (synthetic and self-test benchmarks, no human subjects) can proceed while that conversation happens. Phase 2 (studies with people, and any preprint that uses those data) waits for IRB approval.
