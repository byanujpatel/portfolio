# Calculate final score
final_score = negative_points - positive_points

# Determine grade based on food type
grade_thresholds = self.criteria.get('final_grade_assignment', {})
thresholds = grade_thresholds.get('beverages', {}) if is_beverage else grade_thresholds.get('solid_foods', {})

grade = 'E'  # Default to worst grade
for g, threshold_str in thresholds.items():
    # Parse the threshold
    if '≤' in threshold_str:
        value = float(threshold_str.split('≤')[1].split()[0])
        if final_score <= value:
            grade = g
            break
