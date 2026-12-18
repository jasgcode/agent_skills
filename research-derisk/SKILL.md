---
name: research-derisk
description: Orders research experiments by risk and cost. Use when planning probes, prioritizing experiments, interpreting failures or deciding whether to abandon an approach.
---

Identify what must succeed. Estimate each step’s probability of success p and duration t. Respect dependencies. For independent steps with failures visible throughout, rank by decreasing ln(1/p)/t under constant hazard. For end-only feedback, rank by decreasing (1−p)/t.

Replace the leading risk with the cheapest informative probe. Specify the observation that changes the decision. Diagnose failures before updating estimates. Require a concrete argument to abandon an idea.

Use the [guide](GUIDE.md) for conflicting rankings, tooling investments and research modes.
