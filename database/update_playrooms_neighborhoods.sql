-- Update playrooms addresses to include neighborhoods based on city
-- This script adds neighborhood names to addresses for better filtering

-- Podgorica playrooms
UPDATE playrooms 
SET address = 'Centar, Slobode 78'
WHERE location = 'Podgorica, Montenegro' 
  AND address = 'Slobode 78';

UPDATE playrooms 
SET address = 'Centar, Bulevar Svetog Petra Cetinjskog 123'
WHERE location = 'Podgorica, Montenegro' 
  AND address = 'Bulevar Svetog Petra Cetinjskog 123';

-- Budva playrooms
UPDATE playrooms 
SET address = 'Stari Grad, Mediteranska 15'
WHERE location = 'Budva, Montenegro' 
  AND address = 'Mediteranska 15';

UPDATE playrooms 
SET address = 'Stari Grad, Njegoševa 45'
WHERE location = 'Budva, Montenegro' 
  AND address = 'Njegoševa 45';

UPDATE playrooms 
SET address = 'Stari Grad, ' || address
WHERE location = 'Budva, Montenegro' 
  AND address NOT LIKE 'Stari Grad%'
  AND address NOT LIKE 'Bečići%'
  AND address NOT LIKE 'Petrovac%'
  AND address NOT LIKE 'Sveti Stefan%'
  AND address NOT LIKE 'Rafailovici%'
  AND address NOT LIKE 'Pržno%'
  AND address NOT LIKE 'Jaz%'
  AND address NOT LIKE 'Mogren%';

-- Kotor playrooms
UPDATE playrooms 
SET address = 'Stari Grad, Trg od Oružja 3'
WHERE location = 'Kotor, Montenegro' 
  AND address = 'Trg od Oružja 3';

UPDATE playrooms 
SET address = 'Stari Grad, ' || address
WHERE location = 'Kotor, Montenegro' 
  AND address NOT LIKE 'Stari Grad%'
  AND address NOT LIKE 'Dobrota%'
  AND address NOT LIKE 'Muo%'
  AND address NOT LIKE 'Prčanj%'
  AND address NOT LIKE 'Perast%'
  AND address NOT LIKE 'Risan%'
  AND address NOT LIKE 'Orahovac%';

-- Tivat playrooms
UPDATE playrooms 
SET address = 'Centar, Bokeška 22'
WHERE location = 'Tivat, Montenegro' 
  AND address = 'Bokeška 22';

UPDATE playrooms 
SET address = 'Centar, Obala bb'
WHERE location = 'Tivat, Montenegro' 
  AND address = 'Obala bb';

UPDATE playrooms 
SET address = 'Centar, ' || address
WHERE location = 'Tivat, Montenegro' 
  AND address NOT LIKE 'Centar%'
  AND address NOT LIKE 'Krtoli%'
  AND address NOT LIKE 'Lepetane%'
  AND address NOT LIKE 'Krasići%'
  AND address NOT LIKE 'Radovići%'
  AND address NOT LIKE 'Donja Lastva%'
  AND address NOT LIKE 'Gornja Lastva%';

-- Cetinje playrooms
UPDATE playrooms 
SET address = 'Centar, ' || address
WHERE location = 'Cetinje, Montenegro' 
  AND address NOT LIKE 'Centar%'
  AND address NOT LIKE 'Rijeka Crnojevića%'
  AND address NOT LIKE 'Njeguši%'
  AND address NOT LIKE 'Lovćen%';

-- Verify updates
SELECT id, name, location, address 
FROM playrooms 
ORDER BY location, id;

