CREATE CONSTRAINT person_id IF NOT EXISTS FOR (p:Person) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT event_id IF NOT EXISTS FOR (e:Event) REQUIRE e.id IS UNIQUE;
CREATE CONSTRAINT memory_id IF NOT EXISTS FOR (m:Memory) REQUIRE m.id IS UNIQUE;
CREATE CONSTRAINT media_id IF NOT EXISTS FOR (med:Media) REQUIRE med.id IS UNIQUE;
CREATE CONSTRAINT emotion_id IF NOT EXISTS FOR (em:Emotion) REQUIRE em.id IS UNIQUE;

// Timeline reconstruction
// MATCH (p:Person {persona_id: $pid})-[:PARTICIPATED_IN]->(e:Event)
// RETURN e ORDER BY e.date;
