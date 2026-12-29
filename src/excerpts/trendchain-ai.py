message = client.messages.create(
    model=self.model,
    max_tokens=6500,
    temperature=0.45,
    messages=[{"role": "user", "content": prompt}],
    output_config={
        "format": {
            "type": "json_schema",
            "schema": schema,
        }
    },
)
