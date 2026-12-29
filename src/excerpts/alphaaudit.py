workflow.set_entry_point("discovery")
# …
# Discovery flows in parallel to harvesters and SEC claims
workflow.add_edge("discovery", "sec_claims")
workflow.add_edge("discovery", "talent_harvester")
workflow.add_edge("discovery", "pricing_harvester")
workflow.add_edge("discovery", "logistics_harvester")
# …
# Combine harvesters into a single check point (Self-Healing routing)
workflow.add_conditional_edges(
    "talent_harvester",
    self_healing_routing,
    {
        "healing": "healing_repair",
        "synthesis": "analyst_synthesis"
    }
)
# …
workflow.add_edge("healing_repair", "talent_harvester")
workflow.add_edge("healing_repair", "pricing_harvester")
workflow.add_edge("healing_repair", "logistics_harvester")
