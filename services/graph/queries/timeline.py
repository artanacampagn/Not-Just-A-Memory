TIMELINE_QUERY = """
MATCH (p:Person {persona_id: $pid})-[:PARTICIPATED_IN]->(e:Event)
RETURN e
ORDER BY e.date
LIMIT $limit
"""
