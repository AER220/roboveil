# Responsible AI Governance Kit

Supporting documents for a research lab review and for IRB conversations. RoboVeil has two layers: a device-agnostic Core Privacy Gateway (`roboveil/`) and thin device adapters. Reachy Mini plus a local LLM dashboard is Adapter #1 (see `DASHBOARD_INTEGRATION_PLAN.md`). This kit is not legal advice and is not an approved IRB protocol. It is unpaid, open-source research (Apache 2.0).

A typical robotics or HCI lab setup is Reachy Mini Wireless units, run from a robot host laptop, plus a local dashboard for LLM connections. Other robot platforms are out of scope.

| Document | Use |
| --- | --- |
| [NIST_AI_RMF_RISK_REGISTER.md](NIST_AI_RMF_RISK_REGISTER.md) | Govern, Map, Measure, Manage risks for RoboVeil on Reachy Mini Wireless |
| [SYSTEM_MODEL_CARD.md](SYSTEM_MODEL_CARD.md) | Components, intended use, limits, and a data-flow and retention table for a lab lead and an IRB |
| [PRIVACY_EVAL_REPORT.md](PRIVACY_EVAL_REPORT.md) | Measured results from the 23 November 2026 box run, plus what is still unmeasured and how to extend the report |
| [DASHBOARD_INTEGRATION_PLAN.md](DASHBOARD_INTEGRATION_PLAN.md) | Three non-disruptive ways to sit beside a local LLM dashboard, and a five-question discovery checklist |

Publication of any human-subjects work requires IRB approval and a faculty sponsor. Phase 1 (synthetic and self-test benchmarks, no human subjects) can proceed while that conversation happens. Phase 2 (studies with people, and any preprint that uses those data) waits for IRB approval.
