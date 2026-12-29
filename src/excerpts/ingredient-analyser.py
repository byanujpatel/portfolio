# Setup agent
agent = Agent(
    # model=Claude(id="claude-3-5-haiku-20241022", api_key=st.secrets["ANTHROPIC_API_KEY"]),
    model=OpenAIChat(id="o4-mini-2025-04-16", api_key=st.secrets["OPENAI_API_KEY"]),
    tools=[TavilyTools()],
    markdown=True,
    description=SYSTEM_PROMPT,
    instructions=INSTRUCTIONS
)
