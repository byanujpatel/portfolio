-- The same question for a normal database, as a second check of the answer. SQLite 3.38 or newer.
-- Run it in this folder, next to rows.json:  sqlite3 < graph.sql
WITH RECURSIVE
  data AS (SELECT CAST(readfile('rows.json') AS TEXT) AS json),
  supplier AS (SELECT s.key AS place, s.value ->> 'id' AS id, s.value ->> 'registration' AS number FROM data, json_each(data.json, '$.suppliers') AS s),
  -- Suppliers with one registration number are one company. Its first ID stands for all of them.
  company AS (SELECT id, (SELECT other.id FROM supplier AS other WHERE other.id = supplier.id OR other.number = supplier.number ORDER BY other.place LIMIT 1) AS main FROM supplier),
  -- Links that hold on the day and that purchasing may open
  link AS (
    SELECT coalesce(main, l.value ->> 'from') AS start, l.value ->> 'to' AS finish, l.value ->> 'type' AS type
    FROM data, json_each(data.json, '$.links') AS l LEFT JOIN company ON company.id = l.value ->> 'from'
    WHERE '2026-06-15' BETWEEN l.value ->> 'since' AND coalesce(l.value ->> 'until', '9999-12-31')
      AND EXISTS (SELECT 1 FROM json_each(l.value, '$.readers') AS reader WHERE reader.value IN ('everyone', 'purchasing'))),
  walk(node, path, steps) AS (
    SELECT 'S-12', 'S-12', 0
    UNION ALL
    SELECT finish, path || ' → ' || finish, steps + 1 FROM walk JOIN link ON start = node WHERE type IN ('SUPPLIES', 'PART_OF') AND steps < 6)
SELECT node AS product, path FROM walk WHERE node LIKE 'M-%' ORDER BY node;
