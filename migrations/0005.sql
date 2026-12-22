ALTER TABLE profiles ADD COLUMN name_key TEXT;
UPDATE profiles SET name_key=lower(trim(nickname));
CREATE UNIQUE INDEX profile_key ON profiles(name_key);
CREATE UNIQUE INDEX profile_nickname ON profiles(nickname COLLATE NOCASE);
CREATE TABLE admins(player TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE);
CREATE TABLE stories(id TEXT PRIMARY KEY,doc TEXT NOT NULL,published INTEGER NOT NULL DEFAULT 0,created INTEGER NOT NULL);
CREATE INDEX story_feed ON stories(published,created DESC);
INSERT INTO stories VALUES ('signal-01','{"title":"Minut bez signala","scene":"Nestala je traka iz radijskog studija. Tokom prekida u 21.12 unutra je bio samo kradljivac. Tri osobe su koristile tri različita ulaza, po jedna svaki. Ko je uzeo traku?","clues":["Posljednji kadar prije prekida pokazuje da je u studiju ostala osoba sa zapadnog ulaza.","Čitač na sjeveru registrovao je karticu prije one koju je koristila Mia.","Vuk je stigao poslije Mije.","Redoslijed ulazaka bio je istok, zapad, sjever — ali sat na snimku ide unazad. Čitaj redoslijed obrnuto."],"choices":["Mia","Vuk","Una"],"answer":0,"why":"Stvarni redoslijed je sjever, zapad, istok. Mia je došla poslije osobe sa sjevera, a prije Vuka. Zato je ušla druga, sa zapada."}',1,0);
