with ThreadPoolExecutor(max_workers=len(selected_platforms)) as executor:
    # Submit all platforms
    future_to_platform = {
        executor.submit(process_single_platform_fast, state.copy(), platform): platform
        for platform in selected_platforms
    }

    # Collect results as they complete
    for future in as_completed(future_to_platform):
        platform = future_to_platform[future]
        try:
            result = future.result()

            # Update state with results
            state["drafts"][platform] = result["draft"]
            if result.get("metadata"):
