-- Ethospace: Idempotent seed script for 30 verified Wikimedia Commons photographs
-- across the 10 existing destinations in public.places.
-- Run this in the Supabase Dashboard SQL Editor (does not modify schema or RLS).

INSERT INTO public.place_photos (place_id, image_url, source, attribution, is_primary, sort_order)
SELECT
  v.place_id::uuid,
  v.image_url,
  v.source,
  v.attribution,
  v.is_primary,
  v.sort_order
FROM (
  VALUES
    -- 1. Bishnupur
    ('6eef1621-384e-43f5-8995-88220629b163', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Rasmancha_-_Bishnupur_Heritage.jpg/960px-Rasmancha_-_Bishnupur_Heritage.jpg', 'wikimedia', 'Suman Banerjee (CC BY-SA 4.0)', true, 0),
    ('6eef1621-384e-43f5-8995-88220629b163', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Jor_Bangla_Temple_2_Bishnupur.JPG/960px-Jor_Bangla_Temple_2_Bishnupur.JPG', 'wikimedia', 'Amartyabag (CC BY-SA 3.0)', false, 1),
    ('6eef1621-384e-43f5-8995-88220629b163', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Shyamrai_Temple_from_outside.jpg/960px-Shyamrai_Temple_from_outside.jpg', 'wikimedia', 'Gautam Tarafder (CC BY-SA 4.0)', false, 2),

    -- 2. Darjeeling
    ('90c05ef8-d8be-4a29-8295-a59d744ddee2', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Kanchenjunga_and_Darjeeling_city.jpg/960px-Kanchenjunga_and_Darjeeling_city.jpg', 'wikimedia', 'Nasrin Mondal (CC BY-SA 4.0)', true, 0),
    ('90c05ef8-d8be-4a29-8295-a59d744ddee2', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Batasia_Loop_of_Darjeeling_Himalayan_Railway.jpg/960px-Batasia_Loop_of_Darjeeling_Himalayan_Railway.jpg', 'wikimedia', 'Vikramjit Kakati (CC BY-SA 3.0)', false, 1),
    ('90c05ef8-d8be-4a29-8295-a59d744ddee2', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/PXL_20240323_065728783_Cloud_and_Tea_Garden_at_Namring_Tea_Garden_Darjeeling_West_Bengal_734226_01.jpg/960px-PXL_20240323_065728783_Cloud_and_Tea_Garden_at_Namring_Tea_Garden_Darjeeling_West_Bengal_734226_01.jpg', 'wikimedia', 'Sourabh.biswas003 (CC BY-SA 4.0)', false, 2),

    -- 3. Digha
    ('3f51fb65-d78c-4799-be2b-f0bd7aa66c07', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/New_Digha_Sea_beach_in_Digha_01.jpg/960px-New_Digha_Sea_beach_in_Digha_01.jpg', 'wikimedia', 'Pinakpani (CC BY-SA 4.0)', true, 0),
    ('3f51fb65-d78c-4799-be2b-f0bd7aa66c07', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Beach_Ghat_-_New_Digha_-_East_Midnapore_2015-05-03_9779.JPG/960px-Beach_Ghat_-_New_Digha_-_East_Midnapore_2015-05-03_9779.JPG', 'wikimedia', 'Biswarup Ganguly (CC BY 3.0)', false, 1),
    ('3f51fb65-d78c-4799-be2b-f0bd7aa66c07', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/New_Digha_Sea_beach_in_Digha_07.jpg/960px-New_Digha_Sea_beach_in_Digha_07.jpg', 'wikimedia', 'Pinakpani (CC BY-SA 4.0)', false, 2),

    -- 4. Jorasanko Thakur Bari
    ('d56b65aa-b9a0-498c-8fcb-aa323e2723d5', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Jorasanko_Thakurbari.jpg/960px-Jorasanko_Thakurbari.jpg', 'wikimedia', 'Kinjal bose 78 (CC BY-SA 4.0)', true, 0),
    ('d56b65aa-b9a0-498c-8fcb-aa323e2723d5', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Jorasanko_Mansion_-_Kolkata.jpg/960px-Jorasanko_Mansion_-_Kolkata.jpg', 'wikimedia', 'Mark Kobayashi-Hillary (CC BY 2.0)', false, 1),
    ('d56b65aa-b9a0-498c-8fcb-aa323e2723d5', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Torana_-_Jorasanko_Thakur_Bari_-_Chittaranjan_Avenue_-_Kolkata_2015-08-04_1653.JPG/960px-Torana_-_Jorasanko_Thakur_Bari_-_Chittaranjan_Avenue_-_Kolkata_2015-08-04_1653.JPG', 'wikimedia', 'Biswarup Ganguly (CC BY 3.0)', false, 2),

    -- 5. Kalimpong
    ('400abdff-7201-4260-b200-a5462f692ee4', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Zang_Dhok_Palri_Phodang_01.jpg/960px-Zang_Dhok_Palri_Phodang_01.jpg', 'wikimedia', 'Bernard Gagnon (CC BY-SA 4.0)', true, 0),
    ('400abdff-7201-4260-b200-a5462f692ee4', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Morgan_House_Kalimpong_2.jpg/960px-Morgan_House_Kalimpong_2.jpg', 'wikimedia', 'Subhrajyoti07 (CC0)', false, 1),
    ('400abdff-7201-4260-b200-a5462f692ee4', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Kalempung_%28kalimpong%29.jpg/960px-Kalempung_%28kalimpong%29.jpg', 'wikimedia', 'Appra Singh (CC BY-SA 4.0)', false, 2),

    -- 6. Mandarmani
    ('765ae73d-e57c-4a5f-acee-d2c961f65965', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Mandarmani_Sea_beach_02.jpg/960px-Mandarmani_Sea_beach_02.jpg', 'wikimedia', 'Tarunsamanta (CC BY-SA 4.0)', true, 0),
    ('765ae73d-e57c-4a5f-acee-d2c961f65965', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Mandarmani_Sea_beach_04.jpg/960px-Mandarmani_Sea_beach_04.jpg', 'wikimedia', 'Tarunsamanta (CC BY-SA 4.0)', false, 1),
    ('765ae73d-e57c-4a5f-acee-d2c961f65965', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Mandarmani_Sea_beach_in_2025_05.jpg/960px-Mandarmani_Sea_beach_in_2025_05.jpg', 'wikimedia', 'Tarunsamanta (CC BY-SA 4.0)', false, 2),

    -- 7. Murshidabad
    ('2795b901-857e-4eb9-8c1a-1cfee62b4b47', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Hazarduari_-_Murshidabad_-_West_Bengal.jpg/960px-Hazarduari_-_Murshidabad_-_West_Bengal.jpg', 'wikimedia', 'Keates 09 (CC BY-SA 4.0)', true, 0),
    ('2795b901-857e-4eb9-8c1a-1cfee62b4b47', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Katra_Mosque_of_Murshidabad_03.jpg/960px-Katra_Mosque_of_Murshidabad_03.jpg', 'wikimedia', 'Subrata Ghose (CC BY-SA 4.0)', false, 1),
    ('2795b901-857e-4eb9-8c1a-1cfee62b4b47', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Nizamat_Imambara_in_Murshidabad_04.jpg/960px-Nizamat_Imambara_in_Murshidabad_04.jpg', 'wikimedia', 'Subrata Ghose (CC BY-SA 4.0)', false, 2),

    -- 8. Sandakphu
    ('0fa3e868-643d-4876-9772-a0ea1d64af65', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Sandakphu.jpg/960px-Sandakphu.jpg', 'wikimedia', 'solarshakti (CC BY 2.0)', true, 0),
    ('0fa3e868-643d-4876-9772-a0ea1d64af65', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Kangchenjunga_%28Kanchenjunga%29_from_Singalila_National_Park%2C_Sandakphu.jpg/960px-Kangchenjunga_%28Kanchenjunga%29_from_Singalila_National_Park%2C_Sandakphu.jpg', 'wikimedia', 'Abhishek.ghosh1984 (CC BY-SA 4.0)', false, 1),
    ('0fa3e868-643d-4876-9772-a0ea1d64af65', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/2024-03-10_Sandakphu_village_1.jpg/960px-2024-03-10_Sandakphu_village_1.jpg', 'wikimedia', 'Alexkom000 (CC BY 4.0)', false, 2),

    -- 9. Sundarbans
    ('548712a2-65f4-4852-96cf-67e2e96c385c', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Dense_Mangrove_Forest_of_the_Sundarban_Tiger_Reserve_during_High_Tide%2C_West_Bengal%2C_India_02.jpg/960px-Dense_Mangrove_Forest_of_the_Sundarban_Tiger_Reserve_during_High_Tide%2C_West_Bengal%2C_India_02.jpg', 'wikimedia', 'Kingshuk Mondal (CC BY 4.0)', true, 0),
    ('548712a2-65f4-4852-96cf-67e2e96c385c', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Tourist_Boat_in_Sundarbans%2C_West_Bengal%2C_India_03.jpg/960px-Tourist_Boat_in_Sundarbans%2C_West_Bengal%2C_India_03.jpg', 'wikimedia', 'Kingshuk Mondal (CC BY 4.0)', false, 1),
    ('548712a2-65f4-4852-96cf-67e2e96c385c', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Mangrove_Vegetation_of_Sundarban%2C_West_Bengal%2C_India_02.jpg/960px-Mangrove_Vegetation_of_Sundarban%2C_West_Bengal%2C_India_02.jpg', 'wikimedia', 'Kingshuk Mondal (CC BY 4.0)', false, 2),

    -- 10. Victoria Memorial
    ('ade67449-eedb-47bf-ab90-9d4647f22c76', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Victoria_Memorial%2C_Kolkata_-_West_facade_02.jpg/960px-Victoria_Memorial%2C_Kolkata_-_West_facade_02.jpg', 'wikimedia', 'Bernard Gagnon (CC BY-SA 3.0)', true, 0),
    ('ade67449-eedb-47bf-ab90-9d4647f22c76', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Victoria_Memorial_situated_in_Kolkata.jpg/960px-Victoria_Memorial_situated_in_Kolkata.jpg', 'wikimedia', 'Subhrajyoti07 (CC BY-SA 4.0)', false, 1),
    ('ade67449-eedb-47bf-ab90-9d4647f22c76', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Victoria_Memorial_Kolkata_at_night.jpg/960px-Victoria_Memorial_Kolkata_at_night.jpg', 'wikimedia', 'DeepanjanGhosh (CC BY-SA 4.0)', false, 2)
) AS v(place_id, image_url, source, attribution, is_primary, sort_order)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.place_photos p
  WHERE p.place_id = v.place_id::uuid
    AND p.image_url = v.image_url
);
