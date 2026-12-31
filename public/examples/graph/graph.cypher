// The example for Neo4j 5: the same rows and the same questions. Everything in it is invented.
// Written from the Neo4j documentation. It hasn't been run in Neo4j yet. The answers below come from graph.mjs and graph.sql.
// Paste it into an empty database. The lines with :param set the values for Neo4j Browser and Cypher Shell.

// 1. One node for each ID, and one supplier for each registration number
CREATE CONSTRAINT supplier_registration IF NOT EXISTS FOR (n:Supplier) REQUIRE n.registration IS UNIQUE;
CREATE CONSTRAINT supplier_id IF NOT EXISTS FOR (n:Supplier) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT part_id IF NOT EXISTS FOR (n:Part) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT product_id IF NOT EXISTS FOR (n:Product) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT contract_id IF NOT EXISTS FOR (n:Contract) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT clause_id IF NOT EXISTS FOR (n:Clause) REQUIRE n.id IS UNIQUE;

// 2. Suppliers. A row with a registration number that is already there adds its ID to that company.
UNWIND [
  {id: "S-11", name: "Pumbrook", registration: "R-7011"},
  {id: "S-12", name: "Vexholm", registration: "R-7012"},
  {id: "S-13", name: "Glasquin", registration: "R-7013"},
  {id: "S-14", name: "Cirvane", registration: "R-7014"},
  {id: "S-15", name: "Boxwillow", registration: "R-7015"}
] AS row
MERGE (s:Supplier {registration: row.registration})
ON CREATE SET s.id = row.id, s.name = row.name, s.ids = [row.id]
ON MATCH SET s.ids = CASE WHEN row.id IN s.ids THEN s.ids ELSE s.ids + row.id END;
UNWIND [
  {id: "S-21", name: "VEXHOLM LTD", registration: "R-7012"}
] AS row
MERGE (s:Supplier {registration: row.registration})
ON CREATE SET s.id = row.id, s.name = row.name, s.ids = [row.id]
ON MATCH SET s.ids = CASE WHEN row.id IN s.ids THEN s.ids ELSE s.ids + row.id END;
// Without a number there is nothing to compare, so these stay apart until a person decides.
UNWIND [
  {id: "S-22", name: "Cirvane Boards"}
] AS row
MERGE (s:Supplier {id: row.id})
ON CREATE SET s.name = row.name, s.ids = [row.id];

// 3. Parts, products and contracts
UNWIND [
  {id: "P-31", name: "valve"},
  {id: "P-32", name: "pump"},
  {id: "P-33", name: "heating unit"},
  {id: "P-34", name: "seal"},
  {id: "P-35", name: "sensor"},
  {id: "P-36", name: "hose"},
  {id: "P-37", name: "filter"},
  {id: "P-38", name: "display"},
  {id: "P-39", name: "control board"}
] AS row
MERGE (n:Part {id: row.id})
SET n.name = row.name;
UNWIND [
  {id: "M-20", name: "coffee machine for one cup"},
  {id: "M-30", name: "coffee machine for the office"},
  {id: "M-40", name: "espresso machine"},
  {id: "M-50", name: "filter coffee machine"},
  {id: "M-60", name: "coffee machine with a milk jug"},
  {id: "M-70", name: "coffee machine with a screen"},
  {id: "M-80", name: "coffee machine for hotels"}
] AS row
MERGE (n:Product {id: row.id})
SET n.name = row.name;
UNWIND [
  {id: "C-40", name: "contract with a bakery"},
  {id: "C-41", name: "contract with a hotel"},
  {id: "C-42", name: "contract with an office"},
  {id: "C-43", name: "contract with a school"},
  {id: "C-44", name: "contract with a restaurant"},
  {id: "C-45", name: "contract with a clinic"}
] AS row
MERGE (n:Contract {id: row.id})
SET n.name = row.name;

// 4. Links, with the days they hold and who may open them
UNWIND [
  {id: "L-01", from: "S-12", to: "P-31", since: "2025-02-01", readers: ["purchasing", "management"]},
  {id: "L-02", from: "S-11", to: "P-32", since: "2024-06-01", readers: ["purchasing", "management"]},
  {id: "L-03", from: "S-12", to: "P-34", since: "2024-06-01", until: "2026-03-31", readers: ["purchasing", "management"]},
  {id: "L-04", from: "S-13", to: "P-34", since: "2026-04-01", readers: ["purchasing", "management"]},
  {id: "L-05", from: "S-14", to: "P-35", since: "2025-01-01", readers: ["purchasing", "management"]},
  {id: "L-06", from: "S-21", to: "P-37", since: "2025-09-01", readers: ["purchasing", "management"]},
  {id: "L-07", from: "S-22", to: "P-38", since: "2025-09-01", readers: ["purchasing", "management"]},
  {id: "L-08", from: "S-12", to: "P-39", since: "2026-01-01", readers: ["management"]}
] AS row
MATCH (s:Supplier) WHERE row.from IN s.ids
MATCH (p:Part {id: row.to})
MERGE (s)-[link:SUPPLIES {id: row.id}]->(p)
SET link.since = date(row.since), link.until = date(row.until), link.readers = row.readers, link.entered = row.from;
UNWIND [
  {id: "L-20", from: "P-31", to: "M-20", since: "2024-06-01", readers: ["everyone"]},
  {id: "L-21", from: "P-31", to: "P-33", since: "2025-02-01", readers: ["everyone"]},
  {id: "L-22", from: "P-35", to: "P-33", since: "2025-02-01", readers: ["everyone"]},
  {id: "L-23", from: "P-33", to: "M-30", since: "2025-02-01", readers: ["everyone"]},
  {id: "L-24", from: "P-34", to: "M-40", since: "2024-06-01", readers: ["everyone"]},
  {id: "L-25", from: "P-36", to: "M-50", since: "2024-06-01", readers: ["everyone"]},
  {id: "L-26", from: "P-37", to: "M-60", since: "2025-09-01", readers: ["everyone"]},
  {id: "L-27", from: "P-38", to: "M-70", since: "2025-09-01", readers: ["everyone"]},
  {id: "L-28", from: "P-39", to: "M-80", since: "2026-01-01", readers: ["everyone"]},
  {id: "L-29", from: "P-32", to: "M-30", since: "2025-02-01", readers: ["everyone"]},
  {id: "L-30", from: "P-32", to: "M-40", since: "2024-06-01", readers: ["everyone"]},
  {id: "L-31", from: "P-32", to: "M-60", since: "2025-09-01", readers: ["everyone"]}
] AS row
MATCH (a:Part {id: row.from})
MATCH (b:Part|Product {id: row.to})
MERGE (a)-[link:PART_OF {id: row.id}]->(b)
SET link.since = date(row.since), link.until = date(row.until), link.readers = row.readers;
UNWIND [
  {id: "L-40", from: "M-20", to: "C-40", since: "2024-07-01", until: "2026-02-28", readers: ["everyone"]},
  {id: "L-41", from: "M-20", to: "C-41", since: "2025-01-01", readers: ["everyone"]},
  {id: "L-42", from: "M-30", to: "C-42", since: "2025-03-01", readers: ["everyone"]},
  {id: "L-43", from: "M-60", to: "C-43", since: "2025-10-01", readers: ["everyone"]},
  {id: "L-44", from: "M-40", to: "C-44", since: "2025-01-01", readers: ["everyone"]},
  {id: "L-45", from: "M-70", to: "C-45", since: "2025-10-01", readers: ["everyone"]}
] AS row
MATCH (m:Product {id: row.from})
MATCH (c:Contract {id: row.to})
MERGE (m)-[link:SOLD_UNDER {id: row.id}]->(c)
SET link.since = date(row.since), link.until = date(row.until), link.readers = row.readers;

// 5. The clauses of the contracts
UNWIND [
  {contract: "C-40", id: "C-40.7", title: "Contract C-40, clause 7", text: "If a part can no longer be delivered, the customer is told within 3 days.", since: "2024-07-01", until: "2026-02-28", readers: ["everyone"], notice_days: 3},
  {contract: "C-41", id: "C-41.2", title: "Contract C-41, clause 2", text: "The warranty runs for 24 months.", since: "2025-01-01", readers: ["everyone"]},
  {contract: "C-41", id: "C-41.7", title: "Contract C-41, clause 7", text: "If a part can no longer be delivered, the customer is told within 5 days.", since: "2025-01-01", readers: ["everyone"], notice_days: 5},
  {contract: "C-42", id: "C-42.4", title: "Contract C-42, clause 4", text: "If a part can no longer be delivered, the customer is told within 20 days.", since: "2025-03-01", until: "2026-03-31", readers: ["everyone"], notice_days: 20},
  {contract: "C-42", id: "A-42.1", title: "Amendment to contract C-42, clause 1", text: "This replaces clause 4. If a part can no longer be delivered, the customer is told within 10 days.", since: "2026-04-01", readers: ["everyone"], notice_days: 10},
  {contract: "C-43", id: "C-43.2", title: "Contract C-43, clause 2", text: "The warranty runs for 36 months.", since: "2025-10-01", readers: ["everyone"]},
  {contract: "C-43", id: "C-43.5", title: "Contract C-43, clause 5", text: "Spare parts are available for 10 years.", since: "2025-10-01", readers: ["everyone"]},
  {contract: "C-44", id: "C-44.3", title: "Contract C-44, clause 3", text: "If a part can no longer be delivered, the customer is told within 7 days.", since: "2025-01-01", readers: ["everyone"], notice_days: 7},
  {contract: "C-44", id: "X-44.1", title: "Annex to contract C-44, clause 1", text: "The customer is told within 14 days when a part can no longer be delivered.", since: "2025-01-01", readers: ["everyone"], notice_days: 14},
  {contract: "C-45", id: "C-45.1", title: "Contract C-45, clause 1", text: "A technician comes to the customer within 2 days.", since: "2025-10-01", readers: ["everyone"]}
] AS row
MATCH (c:Contract {id: row.contract})
MERGE (clause:Clause {id: row.id})
SET clause.title = row.title, clause.text = row.text, clause.since = date(row.since), clause.until = date(row.until),
    clause.readers = row.readers, clause.notice_days = row.notice_days
MERGE (c)-[:HAS_CLAUSE]->(clause);

// The questions only read. A read transaction alone is no access control, says the driver manual. A database user that
// can't write is safer, and its role needs the Enterprise Edition or a larger Aura plan.
:param supplier => "S-12"
:param day => date("2026-06-15")
:param who => "purchasing"

// Which products depend on supplier S-12?
MATCH path = (s:Supplier)
  -[:SUPPLIES|PART_OF]->{1,6}(p:Product)
WHERE $supplier IN s.ids
  AND all(link IN relationships(path)
    WHERE link.since <= $day
    AND coalesce(link.until, $day) >= $day
    AND any(reader IN link.readers
      WHERE reader IN ["everyone", $who]))
RETURN p.id AS product,
  [n IN nodes(path) | n.id] AS path
ORDER BY product;
// Expected: S-12 → P-31 → M-20, S-12 → P-31 → P-33 → M-30, S-12 → P-37 → M-60

// Which parts have no supplier this person can see?
MATCH (part:Part)-[use:PART_OF]->()
WHERE use.since <= $day
  AND coalesce(use.until, $day) >= $day
  AND any(reader IN use.readers
    WHERE reader IN ["everyone", $who])
  AND NOT EXISTS {
    MATCH ()-[link:SUPPLIES|PART_OF]->(part)
    WHERE link.since <= $day
      AND coalesce(link.until, $day) >= $day
      AND any(reader IN link.readers
        WHERE reader IN ["everyone", $who])
  }
RETURN DISTINCT part.id AS part
ORDER BY part;
// Expected: P-36, P-39

// Which contracts are affected, and which clause sets the deadline?
MATCH path = (s:Supplier)
  -[:SUPPLIES|PART_OF]->{1,6}(:Product)
  -[:SOLD_UNDER]->(c:Contract)
WHERE $supplier IN s.ids
  AND all(link IN relationships(path)
    WHERE link.since <= $day
    AND coalesce(link.until, $day) >= $day
    AND any(reader IN link.readers
      WHERE reader IN ["everyone", $who]))
OPTIONAL MATCH (c)-[:HAS_CLAUSE]->(clause:Clause)
WHERE clause.notice_days IS NOT NULL
  AND clause.since <= $day
  AND coalesce(clause.until, $day) >= $day
  AND any(reader IN clause.readers
    WHERE reader IN ["everyone", $who])
RETURN c.id AS contract, clause.id AS clause,
  clause.notice_days AS days,
  [n IN nodes(path) | n.id] AS path
ORDER BY contract;
// Expected: C-41 C-41.7 5, C-42 A-42.1 10, C-43 without a clause
